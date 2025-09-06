export type IssueCategory = 'billing' | 'technical support' | 'general enquiry' | 'buy airtime' | 'buy data';

export const knowledgeBase = new Map<IssueCategory, string>([
  [
    'billing',
    "For billing inquiries, you can check your account balance by dialing *188# or by logging into the Telkom app. If you need more specific help, you can say 'speak to an agent' on your next query.",
  ],
  [
    'technical support',
    "For technical issues, please first try to solve the problem by restarting your device and router. If the issue continues, I can help you log a fault. Just say 'log a fault' and I will guide you through the process.",
  ],
  [
    'general enquiry',
    "I can answer general questions about Telkom's products and services. Please state your question, and I will do my best to provide an answer.",
  ],
  [
    'buy airtime',
    'Your request to buy airtime has been successfully processed. You will receive an SMS confirmation shortly.',
  ],
  [
    'buy data',
    'Your data bundle purchase was successful. You will receive an SMS confirmation with your new balance shortly.',
  ]
]);
