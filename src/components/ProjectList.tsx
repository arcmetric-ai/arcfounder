'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { Database } from '@/types/supabase'
import Link from 'next/link'

type Project = Database['public']['Tables']['projects']['Row']

export default function ProjectList() {
    const [projects, setProjects] = useState<Project[]>([])
    const [loading, setLoading] = useState(true)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const supabase = createClient()

    useEffect(() => {
        const fetchProjects = async () => {
            const { data, error } = await supabase
                .from('projects')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching projects:', JSON.stringify(error, null, 2))
                setErrorMsg(error.message || 'Failed to fetch projects. Check database setup.')
            } else {
                setProjects(data || [])
            }
            setLoading(false)
        }

        fetchProjects()
    }, [supabase])

    if (loading) {
        return <div className="text-center py-10">Loading projects...</div>
    }

    if (errorMsg) {
        return (
            <div className="p-4 bg-red-50 text-red-700 rounded-md border border-red-200">
                <h3 className="font-bold">Error</h3>
                <p>{errorMsg}</p>
                <p className="text-sm mt-2">Did you run the SQL setup script in Supabase?</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
                <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block p-6 bg-white rounded-lg border border-gray-200 shadow-md hover:bg-gray-50 transition-colors"
                >
                    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
                        {project.name}
                    </h5>
                    <p className="font-normal text-gray-700">
                        {project.description || 'No description provided.'}
                    </p>
                </Link>
            ))}
            {projects.length === 0 && (
                <div className="col-span-full text-center py-10 text-gray-500">
                    No projects found. Create one to get started!
                </div>
            )}
        </div>
    )
}
