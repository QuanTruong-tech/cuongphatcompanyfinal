import {
  useEffect,
  useState,
} from 'react';

import { Navigate } from 'react-router-dom';

import { supabase } from '../lib/supabase';

export default function ProtectedRoute({
  children,
}) {
  const [allowed, setAllowed] =
    useState(null);

  useEffect(() => {
    let active = true;

    let requestId = 0;

    let timer;

    let currentUserId = null;

    // =====================================
    // KIỂM TRA QUYỀN ADMIN
    // =====================================

    async function checkPermission(id) {
      try {
        const { data, error } =
          await supabase.rpc('is_admin');

        if (
          active &&
          id === requestId
        ) {
          setAllowed(
            !error && data === true
          );
        }

      } catch {
        if (
          active &&
          id === requestId
        ) {
          setAllowed(false);
        }
      }
    }

    // =====================================
    // THEO DÕI PHIÊN ĐĂNG NHẬP
    // =====================================

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;

        const id = ++requestId;

        window.clearTimeout(timer);

        if (
          event === 'SIGNED_OUT' ||
          !session
        ) {
          currentUserId = null;

          setAllowed(false);

          return;
        }

        // Kiểm tra lại khi tài khoản thay đổi.

        if (
          currentUserId !== session.user.id
        ) {
          currentUserId = session.user.id;

          setAllowed(null);
        }

        // Thực hiện RPC bên ngoài
        // callback của Supabase Auth.

        timer = window.setTimeout(() => {
          if (
            active &&
            id === requestId
          ) {
            checkPermission(id);
          }
        }, 0);
      }
    );

    // =====================================
    // CLEANUP
    // =====================================

    return () => {
      active = false;

      requestId += 1;

      window.clearTimeout(timer);

      subscription.unsubscribe();
    };

  }, []);

  // =====================================
  // LOADING
  // =====================================

  if (allowed === null) {
    return (
      <div
        className="cp-page-loading"
        role="status"
      >
        <span
          className="cp-page-loading-spinner"
          aria-hidden="true"
        />

        <span>
          Đang kiểm tra quyền truy cập...
        </span>
      </div>
    );
  }

  // =====================================
  // KHÔNG CÓ QUYỀN ADMIN
  // =====================================

  if (!allowed) {
    return (
      <Navigate
        to="/admin/login"
        replace
      />
    );
  }

  // =====================================
  // CHO PHÉP TRUY CẬP
  // =====================================

  return children;
}