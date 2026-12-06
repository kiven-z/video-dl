import { RouterProvider } from 'react-router-dom';

import { Toaster } from '@/components/ui/sonner';
import { router } from '@/router';

function App() {
  return (
    <>
      <RouterProvider future={{ v7_startTransition: true }} router={router} />
      <Toaster position="top-right" />
    </>
  );
}

export default App;
