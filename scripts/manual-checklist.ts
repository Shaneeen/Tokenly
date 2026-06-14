const checklist = [
  "Customer can register with phone number and password.",
  "Customer can log in and view only their own wallets.",
  "Staff can log in and see assigned businesses only.",
  "Owner can create a business from the staff dashboard.",
  "Staff can create or fetch a wallet by customer phone number.",
  "Redeem credits fails when requested amount would make balance negative.",
  "Every add/redeem/refund/adjustment creates a WalletTransaction row.",
  "Manager/owner can refund or adjust credits.",
  "Owner can assign staff roles from settings.",
  "Staff cannot access a business they are not assigned to."
];

console.log("Tokenly manual verification checklist");
for (const item of checklist) {
  console.log(`- ${item}`);
}
