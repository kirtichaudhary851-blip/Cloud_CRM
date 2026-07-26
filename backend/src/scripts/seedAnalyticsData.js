// Manual dev-only script — NOT imported by app.js/server.js, NOT a
// "Deals/Contacts/Tasks module". It exists purely because Phase 4C needs
// real data to chart, and the CRUD screens that would normally create that
// data (Contacts, Deals, Tasks) are later phases. Run it by hand whenever
// you want fresh sample analytics data:
//
//   cd backend
//   node src/scripts/seedAnalyticsData.js
//
// Requires at least one real registered user in the database already
// (register/login normally first) — seeded Deals/Contacts/Tasks are
// distributed across whichever users exist as their `owner`.
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import { User } from '../models/User.model.js'
import { Deal } from '../models/Deal.model.js'
import { Contact } from '../models/Contact.model.js'
import { Task } from '../models/Task.model.js'
import { DEAL_STAGES } from '../constants/dealStages.js'
import { TASK_STATUS } from '../constants/taskStatus.js'
import { TASK_PRIORITY } from '../constants/taskPriority.js'

const DEAL_COUNT = 40
const CONTACT_COUNT = 25
const TASK_COUNT = 20
const MONTHS_BACK = 12

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const randomItem = (list) => list[randomInt(0, list.length - 1)]

// Spreads seeded records realistically across the last 12 months instead
// of dumping them all "now" — a chart plotting 12 months of flat zeros
// followed by one giant spike today wouldn't demonstrate anything.
const randomDateWithinLast = (months) => {
  const now = new Date()
  const past = new Date(now.getFullYear(), now.getMonth() - months, now.getDate())
  return new Date(randomInt(past.getTime(), now.getTime()))
}

// Weighted, not uniform: more Won than Lost, a healthy spread across the
// earlier pipeline stages too — reads like a real (if small) sales funnel
// instead of 20% in every one of the 5 stages.
const STAGE_WEIGHTS = [
  DEAL_STAGES.NEW,
  DEAL_STAGES.NEW,
  DEAL_STAGES.QUALIFIED,
  DEAL_STAGES.QUALIFIED,
  DEAL_STAGES.PROPOSAL,
  DEAL_STAGES.WON,
  DEAL_STAGES.WON,
  DEAL_STAGES.WON,
  DEAL_STAGES.LOST,
]

const DEAL_TITLES = [
  'Website Revamp',
  'CRM License Renewal',
  'Cloud Migration',
  'Marketing Automation Setup',
  'Annual Support Contract',
  'ERP Integration',
  'Mobile App Development',
  'Data Analytics Package',
  'Security Audit',
  'Onboarding Package',
]

const FIRST_NAMES = ['Aarav', 'Vivaan', 'Isha', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Ananya', 'Karan', 'Priya']
const LAST_NAMES = ['Sharma', 'Verma', 'Gupta', 'Iyer', 'Nair', 'Reddy', 'Kapoor', 'Malhotra', 'Chatterjee', 'Bose']

const TASK_TITLES = [
  'Follow up call',
  'Send proposal',
  'Schedule demo',
  'Contract review',
  'Renewal reminder',
  'Onboarding check-in',
  'Send invoice',
  'Product walkthrough',
]

async function seed() {
  await connectDB()

  const users = await User.find().select('_id fullName').lean()

  if (users.length === 0) {
    console.error(
      '\nNo users found. Register at least one account through the app first — ' +
        'seeded Deals/Contacts/Tasks need a real user to set as their `owner`.\n',
    )
    await mongoose.connection.close()
    process.exit(1)
  }

  console.log(`Found ${users.length} user(s). Distributing seeded records across them...`)

  // Uses the raw MongoDB collection (Model.collection.insertMany), not
  // Mongoose's Model.create() — Mongoose's `timestamps: true` plugin
  // overwrites createdAt with "right now" on every create, which would
  // defeat the whole point of spreading records across the past 12 months.
  // Going through .collection bypasses that (and schema validation), which
  // is fine here since every field below is already built to match the
  // schema exactly.
  const deals = Array.from({ length: DEAL_COUNT }, () => {
    const createdAt = randomDateWithinLast(MONTHS_BACK)
    return {
      title: randomItem(DEAL_TITLES),
      value: randomInt(1000, 50000),
      stage: randomItem(STAGE_WEIGHTS),
      contact: null,
      company: null,
      owner: randomItem(users)._id,
      createdAt,
      updatedAt: createdAt,
    }
  })

  const contacts = Array.from({ length: CONTACT_COUNT }, () => {
    const createdAt = randomDateWithinLast(MONTHS_BACK)
    const firstName = randomItem(FIRST_NAMES)
    const lastName = randomItem(LAST_NAMES)
    return {
      fullName: `${firstName} ${lastName}`,
      email: `${firstName}.${lastName}${randomInt(1, 999)}@example.com`.toLowerCase(),
      phone: `+91${randomInt(7000000000, 9999999999)}`,
      company: null,
      owner: randomItem(users)._id,
      createdAt,
      updatedAt: createdAt,
    }
  })

  const tasks = Array.from({ length: TASK_COUNT }, () => {
    const createdAt = randomDateWithinLast(MONTHS_BACK)
    const dueDate = new Date(createdAt.getTime() + randomInt(-5, 20) * 24 * 60 * 60 * 1000)
    return {
      title: randomItem(TASK_TITLES),
      dueDate,
      priority: randomItem(Object.values(TASK_PRIORITY)),
      status: randomItem(Object.values(TASK_STATUS)),
      owner: randomItem(users)._id,
      createdAt,
      updatedAt: createdAt,
    }
  })

  await Deal.collection.insertMany(deals)
  await Contact.collection.insertMany(contacts)
  await Task.collection.insertMany(tasks)

  console.log(`Inserted ${deals.length} deals, ${contacts.length} contacts, ${tasks.length} tasks.`)

  await mongoose.connection.close()
  process.exit(0)
}

seed().catch(async (error) => {
  console.error('Seeding failed:', error)
  await mongoose.connection.close()
  process.exit(1)
})
