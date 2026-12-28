import { FastStatsIcon } from "./faststats-icon";

export interface OgTemplateProps {
	title: string;
	description?: string;
	/** The sky of the page's section, as a data URL. */
	sky: string;
}

/** The band over a docs page, as a card. */
export function OgTemplate({ title, description, sky }: OgTemplateProps) {
	return (
		<div
			style={{
				display: "flex",
				position: "relative",
				width: "100%",
				height: "100%",
				color: "#ffffff",
				fontFamily: "Geist, sans-serif",
			}}
		>
			<img
				src={sky}
				alt=""
				width={1200}
				height={630}
				style={{ position: "absolute", top: 0, left: 0 }}
			/>
			<div
				style={{
					display: "flex",
					position: "relative",
					flexDirection: "column",
					padding: "60px 64px",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 16 }}>
					<FastStatsIcon fill="#ffffff" style={{ width: 27, height: 36 }} />
					<div style={{ fontSize: 30, fontWeight: 600 }}>FastStats Docs</div>
				</div>
				<div
					style={{
						marginTop: 44,
						maxWidth: 860,
						fontSize: title.length > 40 ? 64 : 84,
						fontWeight: 500,
						letterSpacing: "-0.045em",
						lineHeight: 1.02,
					}}
				>
					{title}
				</div>
				{description && title.length <= 40 && (
					<div
						style={{
							marginTop: 24,
							maxWidth: 640,
							fontSize: 28,
							lineHeight: 1.35,
							lineClamp: 3,
						}}
					>
						{description}
					</div>
				)}
			</div>
		</div>
	);
}
