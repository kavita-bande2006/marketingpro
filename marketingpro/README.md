# MarketingPro Website

A loan-services website (sky blue & white theme). It has an enquiry form, and every submission is saved so the company can view it.

## Folder structure
```
marketingpro/
├── server.js            # Express backend (saves enquiries)
├── package.json
├── data/enquiries.json  # all submitted enquiries (created automatically)
└── public/
    ├── index.html       # main website
    ├── style.css        # theme + layout
    ├── script.js        # menu, EMI calculator, FAQ, form submit
    └── admin.html       # company admin panel
```

## Run it
```bash
npm install
ADMIN_PASSWORD=yourStrongPassword npm start
```
- Website: http://localhost:3000
- Admin panel: http://localhost:3000/admin.html

On Windows (PowerShell): `$env:ADMIN_PASSWORD="yourStrongPassword"; npm start`

If you don't set `ADMIN_PASSWORD`, the default is `admin123`. **Change it before going live.**

## What the company can do in the admin panel
- See every enquiry (name, phone, email, salary, company, date)
- Search and filter by status
- Mark leads as New / Contacted / Converted / Rejected
- Delete entries
- Download everything as a CSV that opens in Excel

## Deploying
Use a host that runs Node and keeps files on disk, such as Render (with a persistent disk), Railway, or a VPS.
Free hosts without a persistent disk will wipe `data/enquiries.json` on each redeploy. To avoid that,
replace the JSON file with MongoDB Atlas (free tier). Only the `readEnquiries` / `saveEnquiries` code in `server.js` needs to change.
