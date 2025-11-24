'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/supabase'
import ChatInterface from '@/components/ChatInterface'
import Link from 'next/link'
import { useParams } from 'next/navigation'

type Page = Database['public']['Tables']['pages']['Row']

export default function PageDetail() {
    const params = useParams()
    const projectId = params.id as string
    const pageId = params.pageId as string
    const [page, setPage] = useState<Page | null>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchPage = async () => {
            const { data, error } = await supabase
                .from('pages')
                .select('*')
                .eq('id', pageId)
                .single()

            if (error) {
                console.error('Error fetching page:', error)
            } else {
                setPage(data)
            }
            setLoading(false)
        }

        fetchPage()
    }, [supabase, pageId])

    if (loading) return <div className="p-8">Loading page...</div>
    if (!page) return <div className="p-8">Page not found</div>

    return (
        <main className="min-h-screen p-8 bg-gray-50">
            <div className="max-w-5xl mx-auto">
                <div className="mb-6">
                    <Link
                        href={`/projects/${projectId}`}
                        className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                    >
                        &larr; Back to Project
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">{page.title}</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Started on {new Date(page.created_at).toLocaleDateString()}
                    </p>
                </div>

                <ChatInterface pageId={pageId} />
            </div>
        </main>
    )
}
