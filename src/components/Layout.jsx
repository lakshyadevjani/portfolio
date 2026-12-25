import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

export default function Layout({ title, children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = title ? `${title} | Lakshya Devjani` : 'Lakshya Devjani';
  }, [title]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <div id="wrapper">
        <main id="main">{children}</main>
        <Sidebar />
      </div>
    </>
  );
}
