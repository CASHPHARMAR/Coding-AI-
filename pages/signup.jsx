import { useState } from 'react';
import pb from '../lib/pocketbase';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await pb.collection('users').create({ email, username, password, passwordConfirm: password });
      await pb.collection('users').authWithPassword(email, password);
      window.location.href = '/';
    } catch (e) {
      alert('Signup failed');
    }
  };

  return (
    <div className="p-6 max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Signup</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full glass p-2 rounded" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="w-full glass p-2 rounded" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input type="password" className="w-full glass p-2 rounded" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn w-full" type="submit">Create account</button>
      </form>
    </div>
  );
}
