'use client';
import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import authService from '@/services/auth.service';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setIsPending(true);
    try {
      await authService.resetPassword(token, password);
      toast.success('Password reset successfully!');
      router.push('/login');
    } catch {
      toast.error('Failed to reset password. The link may have expired.');
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="password">New Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 characters"
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm">Confirm Password</Label>
        <Input
          id="confirm"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Repeat password"
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={isPending || !token}>
        {isPending ? 'Resetting...' : 'Reset Password'}
      </Button>
      {!token && (
        <p className="text-xs text-red-500 text-center">
          Invalid reset link. Please request a new one.
        </p>
      )}
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <Card className="w-full max-w-md mx-4">
      <CardHeader className="text-center">
        <div className="text-3xl font-bold text-[#cc7722] mb-1">BroShaLege</div>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>Enter your new password</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<div className="text-center py-4 text-stone-400">Loading...</div>}>
          <ResetPasswordForm />
        </Suspense>
      </CardContent>
      <CardFooter className="justify-center">
        <Link href="/login" className="text-sm text-[#cc7722] hover:underline">
          Back to Sign In
        </Link>
      </CardFooter>
    </Card>
  );
}
