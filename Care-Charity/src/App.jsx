import useLanguage from "@/hooks/useLanguage";
import { RouterProvider } from "react-router/dom";
import { AuthProvider } from "@/Features/auth";
import { router } from "@/routes";
import ToastProvider from "@/components/ui/Toast";
export default function App() {
  // إعادة رسم الصفحات عند تغيير اللغة عشان كل النصوص تتحدث
  const language = useLanguage();
  return (
    <AuthProvider>
      <ToastProvider>
        <RouterProvider key={language} router={router} />
      </ToastProvider>
    </AuthProvider>
  );
}
