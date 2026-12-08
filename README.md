# Rbin — Municipal Garbage Pickup & Waste Booking System

**Rbin** is a modern, responsive web application for municipal solid waste management. It enables citizens to book doorstep collections for wet and dry waste, view standardized charges, and pay via simulated demo UPI QR codes. Municipal administrators can verify payments, approve requests, dispatch collection trucks, and track pickups.

---

## 🚀 Technology Stack
- **Frontend**: React.js 19 with Vite
- **Styling**: Tailwind CSS v4 & Lucide React Icons
- **Theme**: Professional Green and White municipal theme
- **State Management**: Reactive React Context with `localStorage` persistence

---

## 🌟 Key Features Implemented

### 1. Citizen Customer Portal
- **Customer Registration & Login**: Multi-role login modal with instant 1-click demo login.
- **Interactive Booking Flow**:
  - Waste selection: **Wet Waste (Gila Kachra)**, **Dry Waste (Sukha Kachra)**, or **Both**.
  - Bag quantity counters with live calculation.
  - Pickup address, municipal ward, and schedule (date & time slots).
  - Transparent price breakdown (Base fee ₹20 + ₹15/wet bag + ₹10/dry bag).
  - Simulated **Demo QR Code** payment with copyable Demo UTR reference.
  - Automatic initial status: **Pending Verification** until admin approves.
- **Customer Dashboard**:
  - Live status tracking badge (Pending, Approved, Assigned, In Progress, Completed, Rejected).
  - Step-by-step pickup lifecycle progress bar and activity history logs.

### 2. Municipal Admin Portal
- **Secure Officer Sign-In**: Restricted access for Municipal Solid Waste Management personnel.
- **Booking Management Queue**:
  - View all customer bookings, waste bag quantities, addresses, and demo transaction references.
  - Search and filter by status and waste category.
  - **Verify Demo Payment** & **Approve** or **Reject** bookings (with rejection reason).
  - **Assign Municipal Fleet**: Select compactor trucks and municipal staff crews.
  - **Lifecycle Updates**: Advance statuses (`Approved` → `Assigned` → `In Progress` → `Completed`).

### 3. Illegal Garbage Dumping Notice (Public Warning)
- Dedicated public advisory page strictly prohibiting waste dumping on roadsides, empty plots, and rivers/drains.
- Details statutory monetary fines (₹500 to ₹5,000) under Solid Waste Management Rules, 2016 and Section 268/269 IPC.
- Educational guide on source segregation (Green Bin for wet vs Blue Bin for dry).
- *Strictly informational* — no complaint forms or fine collection portals as per project guidelines.

### 4. Interactive Role Switcher
- A 1-click **"Switch to Admin / Switch to Customer"** button in the top navigation allows seamless toggling between customer booking and administrative management.

---

## 💻 Running the Application

```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser.

