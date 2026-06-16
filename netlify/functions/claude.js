// ══════════════════════════════════════════════════════════════════════════════
//  BELIGHT NEXUS AI — Universal AI Proxy Function
//  Netlify Serverless Function · /api/claude · /api/chat
//
//  Vision: "The AI Workforce for Modern Businesses"
//  Founder: Idris Adeyinka Aderemi · adeyinka846@gmail.com
//
//  SUPPORTS MULTIPLE AI PROVIDERS (in priority order):
//  1. QWEN_API_KEY     — Alibaba Qwen (FREE tier available — RECOMMENDED)
//  2. ANTHROPIC_API_KEY — Anthropic Claude (paid)
//  3. OPENAI_API_KEY   — OpenAI GPT (paid)
//
//  Add any key to Netlify Environment Variables and it works automatically.
//  The function detects which key is available and uses it.
//
//  HOW TO GET FREE QWEN API KEY:
//  1. Go to dashscope.aliyun.com (Alibaba Cloud)
//  2. Sign up free — no credit card required
//  3. Go to API Keys section → Create API Key
//  4. Add to Netlify: QWEN_API_KEY = your-key
//  Free tier: 1,000,000 tokens/month FREE
// ══════════════════════════════════════════════════════════════════════════════

exports.handler = async function(event, context) {

  var headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if(event.httpMethod === 'OPTIONS') return { statusCode:200, headers, body:'' };
  if(event.httpMethod !== 'POST') return {
    statusCode:405, headers,
    body: JSON.stringify({ error:'Method not allowed', code:'METHOD_NOT_ALLOWED' })
  };

  // ── DETECT AVAILABLE AI PROVIDER ──────────────────────────────────────────
  var QWEN_KEY      = process.env.QWEN_API_KEY;
  var ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
  var OPENAI_KEY    = process.env.OPENAI_API_KEY;

  var provider = null;
  if(QWEN_KEY)      provider = 'qwen';
  else if(ANTHROPIC_KEY) provider = 'anthropic';
  else if(OPENAI_KEY)    provider = 'openai';

  if(!provider){
    return {
      statusCode:500, headers,
      body: JSON.stringify({
        error: 'No AI API key configured. Add QWEN_API_KEY to Netlify Environment Variables. Get it FREE at dashscope.aliyun.com — no credit card needed.',
        code: 'NO_API_KEY',
        setup: {
          recommended: 'QWEN_API_KEY',
          free_signup: 'https://dashscope.aliyun.com',
          steps: [
            '1. Go to dashscope.aliyun.com',
            '2. Sign up free (no credit card)',
            '3. Go to API Keys → Create API Key',
            '4. In Netlify: Site Settings → Environment Variables → Add QWEN_API_KEY',
            '5. Trigger redeploy — all AI features activate instantly'
          ]
        }
      })
    };
  }

  // ── PARSE REQUEST ──────────────────────────────────────────────────────────
  var body = {};
  try { body = JSON.parse(event.body || '{}'); }
  catch(e) { return { statusCode:400, headers, body: JSON.stringify({ error:'Invalid JSON', code:'INVALID_JSON' }) }; }

  if(!body.messages || !Array.isArray(body.messages) || body.messages.length === 0){
    return { statusCode:400, headers, body: JSON.stringify({ error:'messages array required', code:'MISSING_MESSAGES' }) };
  }

  // Sanitise messages
  var messages = body.messages
    .filter(function(m){ return m && (m.role==='user'||m.role==='assistant') && m.content; })
    .slice(-20)
    .map(function(m){ return { role:m.role, content:String(m.content).substring(0,10000) }; });

  if(messages.length === 0){
    return { statusCode:400, headers, body: JSON.stringify({ error:'No valid messages', code:'NO_VALID_MESSAGES' }) };
  }

  var system  = body.system ? String(body.system).substring(0,5000) : null;
  var maxTok  = Math.min(parseInt(body.max_tokens)||1000, 4000);

  // ── CALL AI PROVIDER ──────────────────────────────────────────────────────
  try {
    var result = null;

    // ── QWEN (Alibaba) ──────────────────────────────────────────────────────
    if(provider === 'qwen'){
      var qwenMessages = [];
      if(system) qwenMessages.push({ role:'system', content:system });
      messages.forEach(function(m){ qwenMessages.push(m); });

      var qwenBody = {
        model: body.model === 'fast' ? 'qwen-turbo' : 'qwen-plus',
        input: { messages: qwenMessages },
        parameters: {
          max_tokens: maxTok,
          result_format: 'message',
          temperature: 0.7,
          top_p: 0.9
        }
      };

      var qwenRes = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + QWEN_KEY
        },
        body: JSON.stringify(qwenBody)
      });

      var qwenData = await qwenRes.json();

      if(!qwenRes.ok || qwenData.code){
        throw new Error(qwenData.message || qwenData.code || 'Qwen API error ' + qwenRes.status);
      }

      // Normalise Qwen response to Anthropic format (so frontend works with both)
      var qwenText = qwenData.output?.choices?.[0]?.message?.content || qwenData.output?.text || '';
      result = {
        content: [{ type:'text', text:qwenText }],
        model: qwenBody.model,
        provider: 'qwen',
        usage: {
          input_tokens:  qwenData.usage?.input_tokens  || 0,
          output_tokens: qwenData.usage?.output_tokens || 0
        }
      };
      console.log('[BelightNexus] Qwen response | tokens:', JSON.stringify(result.usage));
    }

    // ── ANTHROPIC (Claude) ──────────────────────────────────────────────────
    else if(provider === 'anthropic'){
      var anthBody = {
        model: body.model || 'claude-sonnet-4-20250514',
        max_tokens: maxTok,
        messages: messages
      };
      if(system) anthBody.system = system;

      var anthRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': ANTHROPIC_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify(anthBody)
      });

      var anthData = await anthRes.json();
      if(!anthRes.ok) throw new Error(anthData.error?.message || 'Anthropic API error ' + anthRes.status);
      result = anthData;
      result.provider = 'anthropic';
      console.log('[BelightNexus] Anthropic response | tokens:', JSON.stringify(result.usage));
    }

    // ── OPENAI (GPT) ────────────────────────────────────────────────────────
    else if(provider === 'openai'){
      var oaiMessages = [];
      if(system) oaiMessages.push({ role:'system', content:system });
      messages.forEach(function(m){ oaiMessages.push(m); });

      var oaiBody = {
        model: 'gpt-4o-mini',
        messages: oaiMessages,
        max_tokens: maxTok,
        temperature: 0.7
      };

      var oaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + OPENAI_KEY
        },
        body: JSON.stringify(oaiBody)
      });

      var oaiData = await oaiRes.json();
      if(!oaiRes.ok) throw new Error(oaiData.error?.message || 'OpenAI API error ' + oaiRes.status);

      // Normalise to Anthropic format
      var oaiText = oaiData.choices?.[0]?.message?.content || '';
      result = {
        content: [{ type:'text', text:oaiText }],
        model: oaiBody.model,
        provider: 'openai',
        usage: {
          input_tokens:  oaiData.usage?.prompt_tokens     || 0,
          output_tokens: oaiData.usage?.completion_tokens || 0
        }
      };
      console.log('[BelightNexus] OpenAI response | tokens:', JSON.stringify(result.usage));
    }

    return { statusCode:200, headers, body: JSON.stringify(result) };

  } catch(err) {
    console.error('[BelightNexus] AI call failed:', err.message);

    // Detect specific errors and return helpful messages
    var msg = err.message || 'Unknown error';
    var status = 500;

    if(msg.toLowerCase().includes('unauthorized') || msg.toLowerCase().includes('invalid_api_key')){
      return { statusCode:401, headers, body: JSON.stringify({ error:'Invalid API key. Check your '+provider.toUpperCase()+'_API_KEY in Netlify Environment Variables.', code:'INVALID_KEY', provider }) };
    }
    if(msg.toLowerCase().includes('rate') || msg.toLowerCase().includes('quota')){
      return { statusCode:429, headers, body: JSON.stringify({ error:'Rate limit reached. Please wait a moment and try again.', code:'RATE_LIMIT', provider }) };
    }
    if(msg.toLowerCase().includes('fetch') || msg.toLowerCase().includes('network')){
      return { statusCode:502, headers, body: JSON.stringify({ error:'Could not reach AI service. Check your internet connection.', code:'NETWORK_ERROR', provider }) };
    }

    return { statusCode:status, headers, body: JSON.stringify({ error:msg, code:'AI_ERROR', provider }) };
  }
};
