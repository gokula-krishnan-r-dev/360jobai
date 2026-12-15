/**
 * RentMySkill Payment Success page
 * Landed on after Razorpay payment.completed fires in the HireNow dialog.
 * The actual verification + booking confirmation happens inside the modal handler,
 * so this page is purely a confirmation screen (no re-verify needed).
 * Query params: booking_id (passed by navigate after successful verify).
 */
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PartyPopper, CalendarDays, Search } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

export default function RentMySkillPaymentSuccess() {
  const [params] = useSearchParams();
  const bookingId = params.get('booking_id');

  return (
    <>
      <PageMeta
        title="Booking Confirmed | RentMySkill"
        description="Your RentMySkill booking has been confirmed."
      />
      <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
        <Card className="border border-border w-full max-w-md">
          <CardContent className="p-8 space-y-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10 mx-auto">
              <PartyPopper className="h-8 w-8 text-success" />
            </div>
            <div>
              <p className="font-bold text-xl">Booking Confirmed!</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your payment was received via Razorpay and your booking is now confirmed.
                The provider has been notified.
              </p>
            </div>
            <div className="rounded-xl bg-card border border-border p-4 text-sm text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Gateway</span>
                <span className="font-semibold">Razorpay</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="font-semibold text-success">Paid &amp; Confirmed</span>
              </div>
              {bookingId && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-mono text-xs truncate max-w-[180px]">{bookingId}</span>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <Link to="/rent-my-skill/bookings">
                <Button className="w-full gap-2">
                  <CalendarDays className="h-4 w-4" /> View My Bookings
                </Button>
              </Link>
              <Link to="/rent-my-skill/search">
                <Button variant="outline" className="w-full gap-2">
                  <Search className="h-4 w-4" /> Browse More Skills
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
