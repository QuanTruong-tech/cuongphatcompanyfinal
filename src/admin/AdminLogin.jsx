import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import './admin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();

if (loading) return;

setError('');
setLoading(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        throw new Error('Email hoặc mật khẩu không chính xác.');
      }

      const { data: isAdmin, error: roleError } =
        await supabase.rpc('is_admin');

      if (roleError || isAdmin !== true) {
        await supabase.auth.signOut();
        throw new Error('Bạn không có quyền quản trị.');
      }

      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form
        className="admin-login-form"
        onSubmit={handleLogin}
      >
        <div className="admin-brand">CP</div>

        <h1>CƯỜNG PHÁT</h1>
        <p>Hệ thống quản trị website</p>

        <label htmlFor="admin-email">
  Email
</label>

<input
  id="admin-email"
  type="email"
  autoComplete="username"
  placeholder="Nhập email quản trị"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  disabled={loading}
  required
/>

        <label htmlFor="admin-password">
  Mật khẩu
</label>

<input
  id="admin-password"
  type="password"
  autoComplete="current-password"
  placeholder="Nhập mật khẩu"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  disabled={loading}
  required
/>
        {error && (
          <div className="admin-error">{error}</div>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  );
}