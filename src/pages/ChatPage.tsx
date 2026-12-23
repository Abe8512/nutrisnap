
import React from 'react';
import Layout from '@/components/Layout';
import AIChat from '@/components/AIChat';
import SampleData from '@/components/SampleData';

const ChatPage: React.FC = () => {
  return (
    <Layout>
      <SampleData />
      <AIChat />
    </Layout>
  );
};

export default ChatPage;
