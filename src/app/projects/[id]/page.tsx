'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Database } from '@/types/supabase'
import PageList from '@/components/PageList'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

type Project = Database['public']['Tables']['projects']['Row']

export default function ProjectPage() {
    const params = useParams()
    const projectId = params.id as string
    const [project, setProject] = useState<Project | null>(null)
    const [loading, setLoading] = useState(true)
    const [newPageTitle, setNewPageTitle] = useState('')
    const [isCreating, setIsCreating] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const fetchProject = async () => {
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .eq('id', projectId)
                .single()

            if (error) {
                console.error('Error fetching project:', error)
            } else {
                setProject(data)
            }
            setLoading(false)
        }

        fetchProject()
    }, [supabase, projectId])

    const handleCreatePage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newPageTitle.trim()) return

        const { error } = await supabase.from('pages').insert({
            project_id: projectId,
            title: newPageTitle,
        })

        if (error) {
            console.error('Error creating page:', error)
            alert('Error creating page')
        } else {
            setNewPageTitle('')
            setIsCreating(false)
            // Ideally we'd refresh the list here, but for now a full reload or relying on realtime/state update is needed.
            // Since PageList fetches on mount, we can force a reload or pass a callback.
            // For simplicity in this MVP, we'll just reload the window or use router.refresh() if it was server component.
            // But since PageList is client side, we might need a trigger.
            // Let's just reload for now to be safe and simple.
            window.location.reload()
        }
    }

    if (loading) return <div className="p-8">Loading project...</div>
    if (!project) return <div className="p-8">Project not found</div>

    return (
        <main className="min-h-screen p-8 bg-gray-50">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <Link
                        href="/"
                        className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
                    >
                        &larr; Back to Projects
                    </Link>
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
                            <p className="text-gray-600 mt-2">{project.description}</p>
                        </div>
                        <button
                            onClick={() => setIsCreating(!isCreating)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            {isCreating ? 'Cancel' : '+ New Page'}
                        </button>
                    </div>
                </div>

                {isCreating && (
                    <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
                        <h3 className="text-lg font-semibold mb-4">Create New Page</h3>
                        <form onSubmit={handleCreatePage} className="flex gap-4">
                            <input
                                type="text"
                                value={newPageTitle}
                                onChange={(e) => setNewPageTitle(e.target.value)}
                                placeholder="Page Title"
                                className="flex-1 shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                            >
                                Create
                            </button>
                        </form>
                    </div>
                )}

                <h2 className="text-xl font-semibold text-gray-800 mb-4">Pages</h2>
                <PageList projectId={projectId} />
            </div>
        </main>
    )
}
