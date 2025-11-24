'use client'

import { useState } from 'react'
import ProjectList from '@/components/ProjectList'
import CreateProjectModal from '@/components/CreateProjectModal'

export default function Home() {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <main className="min-h-screen p-8 bg-gray-50">

            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-semibold text-gray-800">Projects</h2>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                    >
                        + New Project
                    </button>
                </div>

                <ProjectList />

                <CreateProjectModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                />
            </div>
        </main>
    )
}
