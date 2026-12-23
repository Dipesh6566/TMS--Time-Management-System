import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Project from "./models/Project.js";
import Task from "./models/Task.js";
import WorkBlog from "./models/WorkBlog.js";

const DEFAULT_PASSWORD = "test1234";

// 5 Managers
const MANAGER_NAMES = [
    "masoom",
    "aarav",
    "priya",
    "rohan",
    "neha"
];

// 25 Team Leads (5 per manager)
const TL_NAMES = [
    "kiran", "vikram", "sneha", "arjun", "meera",
    "rahul", "pooja", "nikhil", "aditi", "varun",
    "shreya", "karthik", "divya", "siddharth", "ritika",
    "manish", "komal", "deepak", "anjali", "harsh",
    "swati", "gaurav", "pallavi", "akash", "nandini"
];

// 125 Employees (5 per TL) - all unique names
const EMPLOYEE_NAMES = [
    "dev", "ananya", "kabir", "tanya", "isha",
    "yash", "riya", "aman", "kajal", "tarun",
    "sana", "vivek", "simran", "pankaj", "radhika",
    "mohit", "payal", "sumit", "bhavna", "chetan",
    "diya", "ekta", "farhan", "geeta", "hemant",
    "indira", "jatin", "kavita", "lokesh", "madhu",
    "naveen", "omkar", "prerna", "qasim", "rashmi",
    "sachin", "tanvi", "uday", "vandana", "wasim",
    "yamini", "zaid", "abhay", "bhumika", "chirag",
    "damini", "eshan", "falguni", "girish", "heena",
    "imran", "juhi", "kunal", "lavanya", "mayank",
    "namrata", "ojas", "parul", "raghav", "saumya",
    "tejas", "urvashi", "vishal", "wafa", "yogesh",
    "zoya", "aditya", "barkha", "chandan", "devika",
    "easha", "faisal", "garima", "harish", "ishita",
    "jayesh", "kalyani", "lalit", "mahesh", "niharika",
    "pawan", "richa", "sagar", "trisha", "umesh",
    "vaishali", "yashika", "zubin", "alok", "bindiya",
    "charan", "deepika", "elena", "firoz", "gautam",
    "harsha", "ilena", "jitendra", "kashish", "laxman",
    "monika", "nitin", "ojasvi", "pranav", "reema",
    "saurabh", "tushar", "utkarsh", "vidya", "waqar",
    "yatin", "zarina", "ankit", "brinda", "chetanraj",
    "darshan", "eshaan", "fatima", "govind", "himani",
    "irfan", "jasmin", "kartikeya", "leena", "mukesh"
];

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function makeEmail(name) {
    return `${name.toLowerCase().replace(/\s+/g, "_")}.test@example.com`;
}

function addDays(baseDate, days) {
    const d = new Date(baseDate);
    d.setUTCDate(d.getUTCDate() + days);
    d.setUTCHours(0, 0, 0, 0);
    return d;
}

async function seed() {
    // Verify all 155 names are unique before touching the database
    const allNames = [...MANAGER_NAMES, ...TL_NAMES, ...EMPLOYEE_NAMES];
    const uniqueNames = new Set(allNames);
    if (uniqueNames.size !== 155) {
        throw new Error(`Expected 155 unique names, got ${uniqueNames.size}`);
    }

    await connectDB();

    // Clear previous seeded data while preserving masoom.test@example.com
    await WorkBlog.deleteMany({});
    await Task.deleteMany({});
    await Project.deleteMany({});
    await User.deleteMany({ email: { $ne: "masoom.test@example.com" } });

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    const now = new Date();
    const projectStart = addDays(now, -20);
    const projectEnd = addDays(now, 40);

    const counts = {
        managers: 0,
        tls: 0,
        employees: 0,
        projects: 0,
        tasks: 0,
        workBlogs: 0
    };

    const managerList = [];
    const tlSummary = [];
    const empSummary = [];

    let tlCursor = 0;
    let empCursor = 0;

    for (let mIdx = 0; mIdx < MANAGER_NAMES.length; mIdx++) {
        const mSlug = MANAGER_NAMES[mIdx];
        const mEmail = makeEmail(mSlug);

        let manager = await User.findOne({ email: mEmail });
        if (!manager) {
            manager = await User.create({
                name: capitalize(mSlug),
                email: mEmail,
                password: hashedPassword,
                role: "manager",
                createdBy: null
            });
        }
        counts.managers++;
        managerList.push({ name: manager.name, email: manager.email });

        // Create 5 TLs for this manager
        const managerTLs = [];
        for (let t = 0; t < 5; t++) {
            const tlSlug = TL_NAMES[tlCursor++];
            const tl = await User.create({
                name: capitalize(tlSlug),
                email: makeEmail(tlSlug),
                password: hashedPassword,
                role: "tl",
                createdBy: manager._id
            });
            counts.tls++;
            managerTLs.push(tl);

            if (t === 0) {
                tlSummary.push({ manager: manager.name, tl: tl.name, email: tl.email });
            }

            // Create 5 Employees for this TL
            const tlEmployees = [];
            for (let e = 0; e < 5; e++) {
                const empSlug = EMPLOYEE_NAMES[empCursor++];
                const emp = await User.create({
                    name: capitalize(empSlug),
                    email: makeEmail(empSlug),
                    password: hashedPassword,
                    role: "employee",
                    createdBy: tl._id
                });
                counts.employees++;
                tlEmployees.push(emp);

                if (t === 0 && e === 0) {
                    empSummary.push({ tl: tl.name, employee: emp.name, email: emp.email });
                }
            }

            // Create 1 Active project per TL so all 5 employees get tasks & 3 workblogs
            const activeProject = await Project.create({
                name: `${capitalize(tlSlug)} Delivery Project`,
                description: `Active project managed by ${manager.name} and led by ${tl.name}.`,
                estimatedHours: 200,
                startDate: projectStart,
                endDate: projectEnd,
                manager: manager._id,
                teamLead: tl._id,
                status: "Active"
            });
            counts.projects++;

            const taskStatuses = ["Assigned", "In Progress", "In Progress", "In Progress", "Completed"];
            const employeeTasks = [];

            for (let eIdx = 0; eIdx < tlEmployees.length; eIdx++) {
                const emp = tlEmployees[eIdx];
                const task = await Task.create({
                    title: `${emp.name} Module ${eIdx + 1}`,
                    description: `Implement and test module ${eIdx + 1} for ${activeProject.name}`,
                    project: activeProject._id,
                    employee: emp._id,
                    assignedBy: tl._id,
                    allocatedHours: 30,
                    status: taskStatuses[eIdx]
                });
                counts.tasks++;
                employeeTasks.push({ emp, task });
            }

            const blogConfigs = [
                {
                    dayOffset: -5,
                    hoursWorked: 6,
                    progress: 35,
                    workDescription: "Set up base module structure and initial API integration.",
                    status: "Approved",
                    reviewedBy: tl._id,
                    reviewComment: "Clean setup and good progress.",
                    reviewedAt: addDays(now, -4)
                },
                {
                    dayOffset: -3,
                    hoursWorked: 5.5,
                    progress: 65,
                    workDescription: "Implemented core business logic and validation checks.",
                    status: "Needs Correction",
                    reviewedBy: tl._id,
                    reviewComment: "Please add edge-case handling for empty inputs.",
                    reviewedAt: addDays(now, -2)
                },
                {
                    dayOffset: -1,
                    hoursWorked: 4.5,
                    progress: 85,
                    workDescription: "Addressed review feedback and updated unit tests.",
                    status: "Submitted",
                    reviewedBy: null,
                    reviewComment: "",
                    reviewedAt: null
                }
            ];

            for (const { emp, task } of employeeTasks) {
                for (const cfg of blogConfigs) {
                    await WorkBlog.create({
                        employee: emp._id,
                        project: activeProject._id,
                        workDate: addDays(now, cfg.dayOffset),
                        entries: [
                            {
                                task: task._id,
                                hoursWorked: cfg.hoursWorked,
                                workDescription: cfg.workDescription,
                                progress: cfg.progress
                            }
                        ],
                        status: cfg.status,
                        reviewedBy: cfg.reviewedBy,
                        reviewComment: cfg.reviewComment,
                        reviewedAt: cfg.reviewedAt
                    });
                    counts.workBlogs++;
                }
            }
        }

        // Create 2 extra projects per manager for status-change demos
        await Project.create([
            {
                name: `${manager.name} Pending Demo Project`,
                description: "Pending project ready to be accepted and assigned a TL.",
                estimatedHours: 120,
                startDate: projectStart,
                endDate: projectEnd,
                manager: manager._id,
                teamLead: null,
                status: "Pending"
            },
            {
                name: `${manager.name} Accepted Demo Project`,
                description: "Accepted project with TL assigned, ready to be activated.",
                estimatedHours: 150,
                startDate: projectStart,
                endDate: projectEnd,
                manager: manager._id,
                teamLead: managerTLs[0]._id,
                status: "Accepted"
            }
        ]);
        counts.projects += 2;
    }

    console.log("\n=== Seed Complete ===");
    console.log("Database totals:", counts);
    console.log(`\nPassword for all accounts: ${DEFAULT_PASSWORD}`);
    console.log("\nManagers (5):", managerList);
    console.log("\nSample TLs (1 shown per manager):", tlSummary);
    console.log("\nSample Employees (1 shown per manager's first TL):", empSummary);

    await mongoose.disconnect();
}

seed().catch(async (error) => {
    console.error("Seed failed:", error);
    await mongoose.disconnect();
    process.exit(1);
});
