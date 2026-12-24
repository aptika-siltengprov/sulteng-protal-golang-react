import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const DICEBEAR_AVATAR_BASE_URL = 'https://api.dicebear.com/11.x/notionists-neutral/svg';

function getAvatarSeed(name: string): string {
	return (
		name
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '') || 'user'
	);
}

function getUserAvatarUrl(name: string): string {
	return `${DICEBEAR_AVATAR_BASE_URL}?seed=${encodeURIComponent(getAvatarSeed(name))}`;
}

export interface UserAvatarProps {
	name: string;
	src?: string;
	size?: 'sm' | 'default' | 'lg';
	className?: string;
}

function getInitials(name: string): string {
	const parts = name
		.trim()
		.split(/\s+/)
		.filter((part) => part.length > 0);
	if (parts.length === 0) {
		return '?';
	}
	if (parts.length === 1) {
		return Array.from(parts[0]!).slice(0, 2).join('').toUpperCase();
	}
	const first = Array.from(parts[0]!)[0] ?? '';
	const last = Array.from(parts[parts.length - 1]!)[0] ?? '';
	return `${first}${last}`.toUpperCase();
}

export function UserAvatar({ name, src, size, className }: UserAvatarProps) {
	return (
		<Avatar
			size={size}
			className={cn(className, 'after:border-muted-foreground! rounded-none! after:rounded-none!')}
		>
			<AvatarImage src={src || getUserAvatarUrl(name)} alt={name} className="rounded-none!" />
			<AvatarFallback className="rounded-none">{getInitials(name)}</AvatarFallback>
		</Avatar>
	);
}
