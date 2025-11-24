'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/supabase'
import MessageItem from './MessageItem'
import MediaUploader from './MediaUploader'
import { User } from '@supabase/supabase-js'

type Message = Database['public']['Tables']['messages']['Row'] & {
    profiles: {
        username: string | null
        avatar_url: string | null
    } | null
}

export default function ChatInterface({ pageId }: { pageId: string }) {
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        fetchUser()

        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*, profiles(username, avatar_url)')
                .eq('page_id', pageId)
                .order('created_at', { ascending: true })

            if (error) {
                console.error('Error fetching messages:', error)
            } else {
                // Cast the data to match our extended Message type since Supabase types might be strict about joins
                setMessages(data as any as Message[])
            }
            setLoading(false)
            scrollToBottom()
        }

        fetchMessages()

        const channel = supabase
            .channel('realtime messages')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `page_id=eq.${pageId}`,
                },
                async (payload) => {
                    // Fetch the profile for the new message
                    const { data: profileData } = await supabase
                        .from('profiles')
                        .select('username, avatar_url')
                        .eq('id', payload.new.user_id)
                        .single()

                    const newMsg = {
                        ...payload.new,
                        profiles: profileData,
                    } as Message

                    setMessages((current) => [...current, newMsg])
                    scrollToBottom()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase, pageId])

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const [mediaUrl, setMediaUrl] = useState<string | null>(null)

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if ((!newMessage.trim() && !mediaUrl) || !user) return

        const content = newMessage.trim()
        const media = mediaUrl

        setNewMessage('') // Optimistic clear
        setMediaUrl(null)

        const { error } = await supabase.from('messages').insert({
            page_id: pageId,
            user_id: user.id,
            content: content,
            media_url: media,
        })

        if (error) {
            console.error('Error sending message:', error)
            alert('Failed to send message')
            setNewMessage(content) // Restore on error
            setMediaUrl(media)
        }
    }

    if (loading) return <div className="p-4">Loading chat...</div>

    return (
        <div className="flex flex-col h-[calc(100vh-200px)] bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex-1 overflow-y-auto p-4">
                {messages.map((msg) => (
                    <MessageItem key={msg.id} message={msg} currentUserId={user?.id} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            {mediaUrl && (
                <div className="px-4 pt-2 bg-white border-t border-gray-200">
                    <div className="relative inline-block">
                        <img src={mediaUrl} alt="Attachment preview" className="h-20 rounded-md border border-gray-300" />
                        <button
                            onClick={() => setMediaUrl(null)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            <div className="p-4 bg-white border-t border-gray-200 rounded-b-lg">
                <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                    <MediaUploader onUploadComplete={(url) => setMediaUrl(url)} />
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={user ? "Type a message..." : "Login to chat"}
                        disabled={!user}
                        className="flex-1 shadow-sm appearance-none border rounded-md py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                        type="submit"
                        disabled={!user || (!newMessage.trim() && !mediaUrl)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Send
                    </button>
                </form>
            </div>
        </div>
    )
}
