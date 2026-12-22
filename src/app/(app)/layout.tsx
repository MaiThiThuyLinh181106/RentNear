import { AuthGate } from "@/components/auth/AuthGate";
import { BottomNav } from "@/components/ui/BottomNav";
import { PolicySweeper } from "@/components/rent/PolicySweeper";
import { ReminderCenter } from "@/components/reminders/ReminderCenter";
import { ContentFrame } from "@/components/site/ContentFrame";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

/**
 * Trên điện thoại: khung Mini App toàn màn hình với thanh tab dưới.
 * Trên máy tính bảng: khung điện thoại ở giữa màn hình.
 * Trên máy tính (từ 1024px): trang web đầy đủ với menu ngang và chân trang.
 * Phải đăng nhập (tên + số điện thoại, OTP giả lập) mới vào được app.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-slate-50 shadow-xl md:my-6 md:min-h-[calc(100dvh-3rem)] md:overflow-hidden md:rounded-[2rem] lg:my-0 lg:min-h-dvh lg:max-w-none lg:overflow-visible lg:rounded-none lg:bg-white lg:shadow-none">
      <AuthGate>
        <PolicySweeper />
        <ReminderCenter />
        <SiteHeader />
        <ContentFrame>{children}</ContentFrame>
        <SiteFooter />
        <BottomNav />
      </AuthGate>
    </div>
  );
}
