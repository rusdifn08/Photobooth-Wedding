import { RouterProvider } from '@tanstack/react-router';
import { router } from '#app/router/routes.tsx';

export function App() {
  return <RouterProvider router={router} />;
}
