require("dotenv").config();
const express = require("express");
const cors = require("cors");
const schemes = require("./schemes");

const {
  BedrockRuntimeClient,
  InvokeModelCommand
} = require("@aws-sdk/client-bedrock-runtime");

const app = express();
app.use(cors());
app.use(express.json());

// AWS Bedrock client
const bedrock = new BedrockRuntimeClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

app.get("/", (req, res) => {
  res.json({ message: "SetuAI Backend Running 🚀" });
});

app.post("/ai/query", async (req, res) => {
  try {
    const { profile } = req.body;

    if (!profile) {
      return res.json({ response: "Profile missing." });
    }

    const { income, occupation, category, language } = profile;

    const eligibleSchemes = schemes.filter((scheme) => {
      return (
        income >= scheme.minIncome &&
        income <= scheme.maxIncome &&
        (scheme.occupation === "Any" ||
          scheme.occupation === occupation) &&
        (scheme.category === "Any" ||
          scheme.category === category)
      );
    });

    if (eligibleSchemes.length === 0) {
      return res.json({
        response:
          language === "hi"
            ? "आप पात्र नहीं हैं।"
            : language === "mr"
            ? "आपण पात्र नाही."
            : language === "ta"
            ? "நீங்கள் தகுதியற்றவர்."
            : language === "bn"
            ? "আপনি যোগ্য নন।"
            : "No eligible schemes found."
      });
    }

    const schemeText = eligibleSchemes
      .map(
        (s) =>
          `Scheme: ${s.name}\nBenefits: ${s.benefits}\nDocuments: ${s.documents}`
      )
      .join("\n\n");

    const prompt =
      language === "hi"
        ? `निम्न सरकारी योजनाओं को सरल हिंदी में समझाइए:\n\n${schemeText}`
        : language === "mr"
        ? `खालील शासकीय योजना सोप्या मराठीत समजावून सांगा:\n\n${schemeText}`
        : language === "ta"
        ? `பின்வரும் அரசுத் திட்டங்களை எளிய தமிழில் விளக்கவும்:\n\n${schemeText}`
        : language === "bn"
        ? `নিম্নলিখিত সরকারি প্রকল্পগুলো সহজ বাংলায় ব্যাখ্যা করুন:\n\n${schemeText}`
        : `Explain the following government schemes clearly:\n\n${schemeText}`;

    // 🔥 Try Bedrock
    try {
      const command = new InvokeModelCommand({
        modelId: "anthropic.claude-3-haiku-20240307-v1:0",
        contentType: "application/json",
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          max_tokens: 300
        }),
      });

      const aiResponse = await bedrock.send(command);
      const decoded = new TextDecoder().decode(aiResponse.body);
      const result = JSON.parse(decoded);

      return res.json({
        response: result.content[0].text
      });

    } catch (bedrockError) {
      console.error("Bedrock Error:", bedrockError);

      // 🔥 Fallback
      return res.json({
        response:
          language === "hi"
            ? "आपकी आय और श्रेणी के आधार पर आप संबंधित सरकारी योजनाओं के पात्र हैं। कृपया आधिकारिक पोर्टल पर आवेदन करें।"
            : language === "mr"
            ? "आपल्या उत्पन्न आणि प्रवर्गाच्या आधारे आपण पात्र आहात."
            : language === "ta"
            ? "உங்கள் வருமானத்தின் அடிப்படையில் நீங்கள் தகுதியானவர்."
            : language === "bn"
            ? "আপনার আয়ের ভিত্তিতে আপনি যোগ্য।"
            : "Based on your profile, you are eligible for relevant government schemes."
      });
    }

  } catch (error) {
    console.error("Server Error:", error);
    res.json({ response: "Server error occurred." });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});