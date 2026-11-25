const prisma = require("../config/prisma");

const DEFAULT_SETTINGS = {
  siteName: "CanMate",
  siteTagline: ".",
  heroTitle: "Pure Water. Delivered Fresh.",
  heroSubtitle: "Fresh, clean and trusted drinking water delivered straight to your doorstep. Your everyday hydration partner.",
  heroBadge: "Pure hydration, delivered",
  aboutTitle: "Making clean hydration simple for everyone.",
  aboutText: "Our mission is to make reliable drinking water delivery simple, convenient and accessible for every home and business.",
  whatsappNumber: "919000000000",
  contactEmail: "contact@canmate.com",
  contactPhone: "+91 90000 00000",
  upiId: "canmate@upi",
  monthlyPlanPrice: "599",
  footerText: "CanMate Water Delivery Service",
};

// GET all settings (public)
const getSettings = async (req, res) => {
    try {
        const rows = await prisma.siteSetting.findMany();
        const settings = { ...DEFAULT_SETTINGS };
        for (const row of rows) {
            settings[row.key] = row.value;
        }
        return res.status(200).json({ message: "Settings fetched", data: settings });
    } catch (error) {
        console.error("GET SETTINGS ERROR:", error);
        return res.status(200).json({ message: "Settings fetched", data: DEFAULT_SETTINGS });
    }
};

// PUT update settings (admin only)
const updateSettings = async (req, res) => {
    try {
        const updates = req.body;

        if (typeof updates !== "object" || Object.keys(updates).length === 0) {
            return res.status(400).json({ message: "No settings to update" });
        }

        const validKeys = Object.keys(DEFAULT_SETTINGS);
        const ops = [];

        for (const [key, value] of Object.entries(updates)) {
            if (validKeys.includes(key) && typeof value === "string") {
                ops.push(
                    prisma.siteSetting.upsert({
                        where: { key },
                        create: { key, value },
                        update: { value },
                    })
                );
            }
        }

        await Promise.all(ops);

        const rows = await prisma.siteSetting.findMany();
        const settings = { ...DEFAULT_SETTINGS };
        for (const row of rows) {
            settings[row.key] = row.value;
        }

        return res.status(200).json({ message: "Settings updated successfully", data: settings });
    } catch (error) {
        console.error("UPDATE SETTINGS ERROR:", error);
        return res.status(500).json({ message: "Failed to update settings" });
    }
};

module.exports = { getSettings, updateSettings, DEFAULT_SETTINGS };
