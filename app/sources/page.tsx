import { SourceLibrary } from '@/components/source-library';

export const metadata = {
  title: '来源库｜FAMA',
  description:
    '查阅近 7 天的 AI 芯片与存储架构资料，按发布日期浏览原文与关联档案。',
};

export default function SourcesPage() {
  return <SourceLibrary range="week" />;
}
