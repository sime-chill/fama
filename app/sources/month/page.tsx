import { SourceLibrary } from '@/components/source-library';

export const metadata = {
  title: '近 30 天的来源｜FAMA',
  description: '查看最近 30 天发布的芯片与存储资料。',
};

export default function SourcesPage() {
  return <SourceLibrary range="month" />;
}
