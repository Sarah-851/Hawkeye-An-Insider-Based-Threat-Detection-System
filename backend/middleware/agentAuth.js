module.exports = function agentAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    const agentKey = process.env.AGENT_API_KEY;
  
    if (!authHeader || authHeader !== `Bearer ${agentKey}`) {
      return res.status(401).json({ message: "Unauthorized agent" });
    }
  
    next();
  };
  