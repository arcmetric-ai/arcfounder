'use client'

import { Database } from '@/types/supabase'

type Message = Database['public']['Tables']['messages']['Row'] & {
    profiles: {
        username: string | null
        avatar_url: string | null
    } | null
}

export default function MessageItem({ message, currentUserId }: { message: Message, currentUserId: string | undefined }) {
    const isOwnMessage = message.user_id === currentUserId
    const date = new Date(message.created_at)
    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    return (
        <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}>
            <div className={`max-w-[70%] ${isOwnMessage ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200'} rounded-lg px-4 py-3 shadow-sm`}>
                {!isOwnMessage && (
                    <div className="text-xs font-bold text-gray-500 mb-1">
                        {message.profiles?.username || 'Unknown User'}
                    </div>
                )}
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
                {message.media_url && (
                    <img
                        src={message.media_url}
                        alt="Shared media"
                        className="mt-2 rounded-md max-h-60 object-cover"
                    />
                )}
                <div className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-200' : 'text-gray-400'} text-right`}>
                    {timeString}
                </div>
            </div>
        </div>
    )
}
