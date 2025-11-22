import {
	Outlet,
	createRootRoute,
	createRoute,
	createRouter,
} from '@tanstack/react-router';
import { AnalyzerPage } from './screens/AnalyzerPage';

const rootRoute = createRootRoute({
	component: () => <Outlet />,
});

const indexRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/',
	component: () => <AnalyzerPage />,
});

const fileRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '$fileId',
	component: () => {
		const { fileId } = fileRoute.useParams();
		return <AnalyzerPage initialFileId={fileId} />;
	},
});

const routeTree = rootRoute.addChildren([indexRoute, fileRoute]);

export const router = createRouter({
	routeTree,
	defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router;
	}
}
