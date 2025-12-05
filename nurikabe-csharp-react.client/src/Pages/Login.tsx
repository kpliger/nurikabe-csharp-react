import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import 'react'
import { UserContext } from "../Components/AuthorizeView";

function Login() {
	const user:any = React.useContext(UserContext);

	// state variables for email and passwords
	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [rememberme, setRememberme] = useState<boolean>(false);
	// state variable for error messages
	const [error, setError] = useState<string>("");
	const navigate = useNavigate();


	useEffect(()=>{
		console.log(user.email);
		if(user.email){
			navigate("/", {replace:true})
			return;
		}
	});

	// handle change events for input fields
	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		if (name === "email") setEmail(value);
		if (name === "password") setPassword(value);
		if (name === "rememberme") setRememberme(e.target.checked);
	};

	const handleRegisterClick = () => {
		navigate("/register");
	}

	// handle submit event for the form
	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		// validate email and passwords
		if (!email || !password) {
			setError("Please fill in all fields.");
		} else {
			// clear error message
			setError("");
			// post data to the /register api

			let loginurl = "";
			if (rememberme == true)
				loginurl = "/api/login?useCookies=true";
			else
				loginurl = "/api/login?useSessionCookies=true";

			fetch(loginurl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					email: email,
					password: password,
				}),
			})

				.then((data) => {
					// handle success or error from the server
					// console.log(data);
					if (data.ok) {
						setError("Successful Login.");
						window.location.href = '/';
					}
					else
						setError("Error Logging In.");

				})
				.catch((error) => {
					// handle network error
					console.error(error);
					setError("Error Logging in.");
				});
		}
	};

	return (
		<div id="authWrapper">
			<div className="containerbox">
				<h3>Login</h3>
				<form onSubmit={handleSubmit}>
					<div className="mb-3">
						<label className="forminput" htmlFor="email">Email:</label>
						<input
							className="form-control"
							type="email"
							id="email"
							name="email"
							value={email}
							onChange={handleChange}
						/>
					</div>
					<div className="mb-3">
						<label htmlFor="password">Password:</label>
						<input
							className="form-control"
							type="password"
							id="password"
							name="password"
							value={password}
							onChange={handleChange}
						/>
					</div>
					<div className="mb-3 form-check">
						<input
							className="form-check-input"
							type="checkbox"
							id="rememberme"
							name="rememberme"
							checked={rememberme}
							onChange={handleChange} />
						<label htmlFor="rememberme" className="form-check-label">Remember Me</label>
					</div>
					<div className="mb-3 d-flex">
						<button type="submit" className="btn btn-primary flex-1">Login</button>
					</div>
					<div>
						<button className="btn btn-link" onClick={handleRegisterClick}>Register</button>
					</div>
				</form>
				{error && <p className="error">{error}</p>}
			</div>
		</div>
	);
}

export default Login;