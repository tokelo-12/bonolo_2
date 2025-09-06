export type IssueCategory = 'billing' | 'technical support' | 'general enquiry';

export const knowledgeBase = new Map<IssueCategory, string>([
  [
    'billing',
    "For billing inquiries, you can check your account balance by dialing *188# or by logging into the Telkom app. If you need more specific help, you can say 'speak to an agent' on your next query.",
  ],
  [
    'technical support',
    'If you are experiencing technical issues, a good first step is to restart your router and device. If the problem persists, you can log a fault on our website or through the Telkom app. You can also say "log a fault" to get help with that.',
  ],
  [
    'general enquiry',
    'For general enquiries, please visit our website at telkom.co.za. You can find information about our products, services, and frequently asked questions there. Feel free to ask another question if you need something specific.',
  ],
]);
