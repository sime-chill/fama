import type { Metadata } from 'next';
import { BriefReader } from '@/components/brief-reader';
import briefs from '@/data/briefs.json';

export const metadata: Metadata = {
  title: '科技 & 产品半周报｜FAMA',
  description:
    '每周一、周四汇总大语言模型、AI 芯片和硬件架构论文，附一手资料和相关产品档案。',
  alternates: { canonical: 'https://yhhe.top/fama/briefs/' },
};

export default function BriefsPage() {
  return <BriefReader issue={briefs.issues[0]} />;
}
