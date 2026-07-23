# Product Requirements Document (PRD)

# Project Name

**(Project Name - To Be Finalized)**

# Product Type

**Cloud-Based Sales CRM (SaaS)**

# Inspired By

Zoho Bigin CRM

---

# 1. Project Overview

The goal of this project is to build a **modern Cloud-Based Sales CRM** inspired by Zoho Bigin. The CRM will help businesses manage customers, companies, sales pipelines, deals, follow-ups, tasks, and team collaboration through a centralized web application.

This project is not intended to be a clone of Zoho Bigin. Instead, it aims to implement the core CRM workflow while introducing a clean UI, scalable architecture, and additional modern features.

---

# 2. Problem Statement

Many small businesses and startups still manage customer data using Excel sheets, WhatsApp chats, notebooks, and emails. This often leads to:

* Customer data scattered across multiple platforms
* Missed follow-ups
* No centralized sales tracking
* Difficulty monitoring team performance
* Lack of sales analytics

This CRM will solve these problems by providing one centralized platform for customer and sales management.

---

# 3. Target Users

* Small Businesses
* Startups
* Sales Teams
* Agencies
* Freelancers

---

# 4. User Roles

## Admin

* Complete system access
* User Management
* Company Settings
* Reports & Dashboard
* Contacts, Companies & Deals Management

## Sales Manager

* Manage team performance
* View team deals
* Assign tasks
* Access reports

## Sales Executive

* Manage own contacts
* Create deals
* Update pipeline
* Complete follow-ups and tasks

---

# 5. Business Workflow

Lead

↓

Contact

↓

Company

↓

Deal

↓

Sales Pipeline

↓

Task / Follow-up

↓

Won / Lost

---

# 6. Core Modules

## Authentication

* Register
* Login
* Logout
* Forgot Password

---

## Dashboard

* Total Contacts
* Total Companies
* Total Deals
* Revenue Overview
* Pending Tasks
* Recent Activities
* Dashboard Analytics

---

## Contacts

* Add Contact
* Edit Contact
* Delete Contact
* Search
* Filter
* Notes
* Tags
* File Attachments

---

## Companies

* Company Profile
* Industry
* Website
* Linked Contacts

---

## Deals

* Create Deal
* Edit Deal
* Delete Deal
* Deal Value
* Expected Closing Date
* Deal Owner

---

## Sales Pipeline

* New
* Qualified
* Contacted
* Meeting Scheduled
* Proposal Sent
* Negotiation
* Won
* Lost

---

## Tasks

* Calls
* Meetings
* Follow-ups
* Due Dates
* Priority

---

## Activities

* Customer Timeline
* Call History
* Meeting History
* Status Updates

---

## Reports

* Monthly Revenue
* Won vs Lost Deals
* Sales Performance
* Deal Statistics

---

## User Management

* Add Users
* Edit Users
* Disable Users
* Assign Roles

---

## Settings

* Company Profile
* User Profile
* Change Password
* Notification Settings

---

# 7. Advanced Features (Future Scope)

* Custom Roles & Permissions
* Global Search
* Activity Timeline
* File Uploads
* Notes
* Tags
* Advanced Filters
* Dashboard Analytics
* Dark Mode
* Import / Export CSV
* Role-Based Access Control (RBAC)
* Email Integration
* WhatsApp Integration
* Workflow Automation

---

# 8. Technology Stack

## Frontend

* React.js
* Tailwind CSS

## Backend

* Node.js
* Express.js

## Database

* MongoDB Atlas

## Authentication

* JWT
* bcrypt

## Charts

* Recharts

## File Storage

* Cloudinary

## Version Control

* Git
* GitHub

## Deployment

* Vercel (Frontend)
* Render (Backend)

---

# 9. Database Collections

* Users
* Contacts
* Companies
* Deals
* Tasks
* Activities
* Notes
* Tags

---

# 10. Development Phases

* Phase 0 – Requirement Analysis & PRD
* Phase 1 – Project Setup & Architecture
* Phase 2 – Authentication Module
* Phase 3 – Dashboard Module
* Phase 4 – Contacts & Companies Module
* Phase 5 – Deals & Sales Pipeline
* Phase 6 – Tasks & Activities
* Phase 7 – Reports & Analytics
* Phase 8 – User Management & Security
* Phase 9 – Testing & Cloud Deployment

---

# 11. Expected Outcome

The final product will be a scalable, cloud-based Sales CRM that enables organizations to manage customer relationships, sales activities, follow-ups, deals, and team performance through a secure and user-friendly web application.
