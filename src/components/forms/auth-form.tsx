'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../buttons';
import { useAuth } from '../../hooks/use-auth';
import Link from 'next/link';
export default function AuthForm({ type }: { type: 'login' | 'register' }) {
  const router = useRouter();
  const { login, register} = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (type === 'login') {
        await login({ email, password });
      } else {
        await register({ email, password });
      }
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      <h2 className="text-2xl font-bold">{type === 'login' ? 'Login' : 'Register'}</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {type === 'register' && (
        <div>
          <label htmlFor="name" className="block mb-2">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded"
            required
          />
        </div>
      )}

      <div>
        <label htmlFor="email" className="block mb-2">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-2 border rounded"
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="block mb-2">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-2 border rounded"
          required
        />
      </div>

      <Button 
        text={
          loading ? 'Loading...' 
          : type === 'login' 
          ? 'Login' 
          : 'Register'
          }/>

      <p className="text-sm text-center">
        {type === 'login' ? 'Don\'t have an account?' : 'Already have an account?'}
        <Link href={type === 'login' ? '/register' : '/login'} className="text-blue-500 hover:text-blue-600">
          {type === 'login' ? ' Register' : ' Login'}
        </Link>
      </p>
    </form>
  );
}