# Quick Start: Services Management

## Access the System

1. **Backend:** http://192.168.1.27:3000 (already running)
2. **Admin Dashboard:** http://192.168.1.27:8081
3. **Login:** admin / admin123

## Create Your First Service

1. Go to **Settings** tab
2. Find **Services Settings** card
3. Click **"Add Service"** button
4. Fill in the form:
   - Service Name: `TELLER`
   - Short Name: `Teller`
   - Reg: `T`
   - Prio: `RPTEL`
5. Click **"Create Service"**
6. Service appears in the table!

## Manage Services

- **Toggle Status:** Click the switch to enable/disable
- **Delete Service:** Click "Delete" button and confirm

## Example Services to Create

```
Service Name: TELLER
Short Name: Teller
Reg: T
Prio: RPTEL

Service Name: SALARY_LOAN
Short Name: Salary Loan
Reg: SL
Prio: PSL

Service Name: VERIFICATION
Short Name: Verification
Reg: V
Prio: PV

Service Name: NEW_ACCOUNTS
Short Name: New Accounts
Reg: NA
Prio: PNA

Service Name: MDS
Short Name: MDS
Reg: M
Prio: PMDS

Service Name: PASSBOOK_UPDATING
Short Name: Passbook Updating
Reg: PU
Prio: PPU
```

## Features

✅ Create services
✅ View all services
✅ Toggle enabled/disabled
✅ Delete services
✅ All actions logged to audit logs

## Troubleshooting

**Issue:** Can't see services
**Solution:** Refresh the page

**Issue:** "Failed to fetch services"
**Solution:** Make sure backend is running on port 3000

**Issue:** Can't create service
**Solution:** Check all fields are filled in

---

That's it! You're ready to manage services. 🎉
