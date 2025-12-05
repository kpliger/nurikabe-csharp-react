import './App.css';

import { BrowserRouter, Routes, Route, } from 'react-router-dom';
import Home from './Pages/Home.tsx';
import Login from './Pages/Login.tsx';
import Register from './Pages/Register.tsx';
import NotFoundPage from './Pages/NotFoundPage.tsx';
import Board from './Pages/Board/Board.tsx';
import Board2 from './Pages/Board/Board2.tsx';
import ToyPage from './Pages/ToyPage.tsx';

import AuthorizeView, { AuthorizedUser } from "./Components/AuthorizeView.tsx";

import 'bootstrap'
import 'bootstrap/dist/css/bootstrap.min.css'
import { useEffect, useRef } from 'react';
import "tailwindcss/index.css"

//This project is base on the works of codingwithtom1
// repo: https://github.com/codingwithtom1/ReactIdentity/tree/main
// video: https://www.youtube.com/watch?v=eYiLt2gQuME


// routing example
// https://v5.reactrouter.com/web/example/route-config


function App() {


	const routes = [
		{
			path: "/",
			authorize: true,
			component: Home
		},
		{
			path: "/login",
			component: Login,
		},
		{
			path: "/register",
			component: Register,
		},
		{
			path: "/board/:size?/:year?/:month?/:day?",
			component: Board,
		},
		{
			path: "/board2/:size?/:year?/:month?/:day?",
			component: Board2,
		},
		{
			path: "/toypage",
			component: ToyPage,
		},
	];

	useEffect(()=>{
		// Get the MediaQueryList object for detecting dark mode preference
        const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        // Add an event listener to the MediaQueryList object to listen for changes
        darkModeMediaQuery.addEventListener('change', handleThemeChange);
        handleThemeChange(darkModeMediaQuery); // Call the handler once to set initial theme
	},[])


	function handleThemeChange(event){
        if (event.matches) {
            $('html').attr('data-bs-theme', 'dark')
        } else {
            $('html').attr('data-bs-theme', 'light')
        }

    };

	function RouteWithSubRoutes(route) {
		let component = <route.component />;
		component = <AuthorizeView isEnableAuthorization={route.authorize}>{component}</AuthorizeView>
		return (
			<Route
				path={route.path}
				element={component}
			/>
		);
	}

	return (
	<>
		<BrowserRouter>
			<Routes>
				{routes.map((route, i) => (
					RouteWithSubRoutes(route)
				))}
				<Route path="*" element={<NotFoundPage />} />
			</Routes>
		</BrowserRouter>
	</>
	);

}
export default App;