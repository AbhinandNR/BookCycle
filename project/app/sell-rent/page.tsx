'use client';
import { redirect } from "next/navigation";

export default function SellRentPage() {
  redirect("/sell-rent/add-book");
  return null;
}
