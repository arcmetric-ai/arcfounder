'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { Database } from '@/types/supabase'
import Link from 'next/link'
import { useParams } from 'next/navigation'

type Page = Database['public']['Tables']['pages']['Row']

export default function PageList({ projectId }: { projectId: string }) {
    const [pages, setPages] = useState<Page[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const fetchPages = async () => {
            const { data, error } = await supabase
                .from('pages')
                .select('*')
                .eq('project_id', projectId)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching pages:', error)
            } else {
                setPages(data || [])
            }
            setLoading(false)
        }

        fetchPages()
    }, [supabase, projectId])

    if (loading) {
        return <div className="text-center py-10">Loading pages...</div>
    }

    return (
        <div className="space-y-4">
            {pages.map((page) => (
                <Link
                    key={page.id}
                    href={`/projects/${projectId}/pages/${page.id}`}
                    className="block p-4 bg-white rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors flex justify-between items-center"
                >
                    <div>
                        <h5 className="text-lg font-bold text-gray-900">{page.title}</h5>
                        <p className="text-sm text-gray-500">
                            Created {new Date(page.created_at).toLocaleDateString()}
                        </p>
                    </div>
                    <span className="text-blue-600 font-medium">Open &rarr;</span>
                </Link>
            ))}
            {pages.length === 0 && (
                <div className="text-center py-10 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
                    No pages yet. Create one to start discussing!
                </div>
            )}
        </div>
    )
}
