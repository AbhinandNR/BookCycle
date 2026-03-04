interface RentalCalculation {
  rentalCharge: number;
  depositAmount: number;
  totalPaid: number;
}

export function calculateRentalCharges(bookPrice: number, weeks: number): RentalCalculation {
  const rentalCharge = bookPrice * 0.05 * weeks;
  const depositAmount = bookPrice * 0.15;
  const totalPaid = rentalCharge + depositAmount;
  
  return {
    rentalCharge: parseFloat(rentalCharge.toFixed(2)),
    depositAmount: parseFloat(depositAmount.toFixed(2)),
    totalPaid: parseFloat(totalPaid.toFixed(2))
  };
}
