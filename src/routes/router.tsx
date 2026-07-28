import { createBrowserRouter } from 'react-router-dom';
import React, { Suspense } from 'react';
import MainLayout from '@/layouts/MainLayout';
import AuthLayout from '@/layouts/AuthLayout';
import ErrorLayout from '@/layouts/ErrorLayout';

import ProtectedRoute from '@/components/layout/ProtectedRoute';

// Lazy load pages
const Home = React.lazy(() => import('@/pages/Home'));
const Movies = React.lazy(() => import('@/pages/Movies'));
const MovieDetails = React.lazy(() => import('@/pages/MovieDetails'));
const Series = React.lazy(() => import('@/pages/Series'));
const SeriesDetails = React.lazy(() => import('@/pages/SeriesDetails'));
const Anime = React.lazy(() => import('@/pages/Anime'));
const Discover = React.lazy(() => import('@/pages/Discover'));
const Genre = React.lazy(() => import('@/pages/Genre'));
const ActorProfile = React.lazy(() => import('@/pages/ActorProfile'));
const Reviews = React.lazy(() => import('@/pages/Reviews'));
const Blog = React.lazy(() => import('@/pages/Blog'));
const BlogDetail = React.lazy(() => import('@/pages/BlogDetail'));
const Search = React.lazy(() => import('@/pages/Search'));
const MyList = React.lazy(() => import('@/pages/MyList'));
const Profile = React.lazy(() => import('@/pages/Profile'));
const WriteBlog = React.lazy(() => import('@/pages/WriteBlog'));
const Login = React.lazy(() => import('@/pages/Login'));
const Signup = React.lazy(() => import('@/pages/Signup'));
const NotFound = React.lazy(() => import('@/pages/NotFound'));

// Admin pages
const AdminLayout = React.lazy(() => import('@/layouts/AdminLayout'));
const AdminDashboard = React.lazy(() => import('@/pages/admin/Dashboard'));
const AdminUsers = React.lazy(() => import('@/pages/admin/UserManagement'));
const AdminReviews = React.lazy(() => import('@/pages/admin/ReviewsManagement'));
const AdminBlogs = React.lazy(() => import('@/pages/admin/BlogManagement'));
const AdminCuration = React.lazy(() => import('@/pages/admin/CurationManagement'));
const AdminModeration = React.lazy(() => import('@/pages/admin/ModerationQueue'));
const AdminEditorial = React.lazy(() => import('@/pages/admin/EditorialManagement'));

// Suspense loading element
const PageLoader = () => (
  <div className="w-full h-96 flex items-center justify-center">
    <div className="shimmer w-32 h-10 rounded-xl" />
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <ErrorLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <Home />
          </Suspense>
        ),
      },
      {
        path: 'movies',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Movies />
          </Suspense>
        ),
      },
      {
        path: 'movies/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <MovieDetails />
          </Suspense>
        ),
      },
      {
        path: 'series',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Series />
          </Suspense>
        ),
      },
      {
        path: 'series/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <SeriesDetails />
          </Suspense>
        ),
      },
      {
        path: 'anime',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Anime />
          </Suspense>
        ),
      },
      {
        path: 'discover',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Discover />
          </Suspense>
        ),
      },
      {
        path: 'genre/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Genre />
          </Suspense>
        ),
      },
      {
        path: 'actor/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <ActorProfile />
          </Suspense>
        ),
      },
      {
        path: 'reviews',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Reviews />
          </Suspense>
        ),
      },
      {
        path: 'blog',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Blog />
          </Suspense>
        ),
      },
      {
        path: 'blog/:id',
        element: (
          <Suspense fallback={<PageLoader />}>
            <BlogDetail />
          </Suspense>
        ),
      },
      {
        path: 'search',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Search />
          </Suspense>
        ),
      },
      {
        path: 'watchlist',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <MyList />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <Profile />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'write-blog',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <WriteBlog />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: 'write-blog/:id',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<PageLoader />}>
              <WriteBlog />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: (
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Login />
          </Suspense>
        ),
      },
      {
        path: 'signup',
        element: (
          <Suspense fallback={<PageLoader />}>
            <Signup />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <ErrorLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminDashboard />
          </Suspense>
        ),
      },
      {
        path: 'users',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminUsers />
          </Suspense>
        ),
      },
      {
        path: 'curation',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminCuration />
          </Suspense>
        ),
      },
      {
        path: 'reviews',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminReviews />
          </Suspense>
        ),
      },
      {
        path: 'blogs',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminBlogs />
          </Suspense>
        ),
      },
      {
        path: 'moderation',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminModeration />
          </Suspense>
        ),
      },
      {
        path: 'editorial',
        element: (
          <Suspense fallback={<PageLoader />}>
            <AdminEditorial />
          </Suspense>
        ),
      },
    ],
  },
]);
