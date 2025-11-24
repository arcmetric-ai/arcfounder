import AuthButton from '@/components/AuthButton'

export default function LoginPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md text-center">
                <div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Sign in to your account
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Arc Founder
                    </p>
                </div>
                <div className="mt-8 flex justify-center">
                    <AuthButton />
                </div>
            </div>
        </div>
    )
}
