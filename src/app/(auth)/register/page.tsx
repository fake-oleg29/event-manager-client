import AuthForm from '@/components/forms/auth-form';

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <AuthForm type="register" />
    </div>
  );
}