function buildSmartPatch(text, profile) {
  if (!text || typeof text !== "string") return null;
  const trimmed = text.trim();
  const currentSkills = Array.isArray(profile?.skills) ? [...profile.skills] : [];

  const addMatch = trimmed.match(/^(?:add|أضف|ضيف)\s+(?:skill\s+|مهارة\s+)?(.+)$/i);
  if (addMatch) {
    const skillName = addMatch[1].trim();
    if (skillName && !currentSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
      return {
        profilePatch: { skills: [...currentSkills, skillName] },
        applied: `Added skill: ${skillName}`,
      };
    }
  }

  const removeMatch = trimmed.match(/^(?:remove|delete|احذف|شيل)\s+(?:skill\s+|مهارة\s+)?(.+)$/i);
  if (removeMatch) {
    const skillName = removeMatch[1].trim().toLowerCase();
    const filtered = currentSkills.filter((s) => s.toLowerCase() !== skillName);
    if (filtered.length !== currentSkills.length) {
      return {
        profilePatch: { skills: filtered },
        applied: `Removed skill: ${removeMatch[1].trim()}`,
      };
    }
  }

  return null;
}

exports.sendPortfolioChat = async (req, res) => {
  try {
    const { text, attachments = [], profile = {} } = req.body || {};

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message text is required.",
      });
    }

    const cleanText = text.trim();
    const patchResult = buildSmartPatch(cleanText, profile);
    const attachmentNote =
      Array.isArray(attachments) && attachments.length > 0
        ? ` (Received ${attachments.length} attachment${attachments.length > 1 ? "s" : ""})`
        : "";

    if (patchResult) {
      return res.status(200).json({
        success: true,
        reply: `Done! ${patchResult.applied}${attachmentNote}.`,
        applied: patchResult.applied,
        followUp: "Would you like to update your bio, projects, or save changes?",
        profilePatch: patchResult.profilePatch,
        canvasCode: null,
      });
    }

    return res.status(200).json({
      success: true,
      reply: `Got it! I reviewed your request "${cleanText}"${attachmentNote} for ${
        profile?.name || "your portfolio"
      }.`,
      applied: "Coach feedback generated",
      followUp: "Try commands like 'add skill TypeScript' or 'remove skill Redis'.",
      profilePatch: null,
      canvasCode: null,
    });
  } catch (error) {
    console.error("Chat controller error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process chat message.",
    });
  }
};