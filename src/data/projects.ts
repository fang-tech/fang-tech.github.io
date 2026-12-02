export interface Project {
	name: string;
	url: string;
	description: string;
}

/** 首页「项目」一栏，最多显示三个；列表为空时这一栏不显示。说明文字取自各仓库自己的简介。 */
export const projects: Project[] = [
	{
		name: 'metacodes',
		url: 'https://github.com/metask-ai/metacodes',
		description:
			'The agent harness you can embed anywhere: a 5.5 MB Zig agent core and coding CLI with a C ABI, graph memory and a kernel no plugin can bypass.',
	},
	{
		name: 'OpenSandbox',
		url: 'https://github.com/opensandbox-group/OpenSandbox',
		description: 'Secure, Fast, and Extensible Sandbox runtime for AI agents.',
	},
	{
		name: 'codex-host',
		url: 'https://github.com/BytePioneer-AI/codex-host',
		description: '在 Codex Desktop 中直接运行 Pi 和 Claude Code。',
	},
];
