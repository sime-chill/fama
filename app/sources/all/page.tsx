import { SourceLibrary } from '@/components/source-library';

export const metadata = {
  title: '全部来源｜FAMA',
  description:
    '查阅 FAMA 全部官方来源及第三方深度阅读，包含日期不完整的历史资料。',
};

export default function SourcesPage() {
  return <SourceLibrary range="all" />;
}
