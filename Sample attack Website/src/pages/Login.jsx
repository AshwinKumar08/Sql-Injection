import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import BasePage from '../components/BasePage';
import { AuthContext } from '../App';

export default function Login() {
  const { session } = useContext(AuthContext) || {};

  if (session && !session.loading && session.logged_in) {
    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    if (next) {
      return <Navigate to={next} replace />;
    }
    if (session.user && session.user.is_admin === 1) {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <BasePage url="/login" />;
}
