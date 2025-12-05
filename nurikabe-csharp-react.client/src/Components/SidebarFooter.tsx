import React from "react";
import { AuthorizedUser, UserContext } from "./AuthorizeView";
import LogoutLink from "./LogoutLink";
import { Link } from "react-router-dom";

function Sidebar() {
	const user:any = React.useContext(UserContext);

	let kpl;
	if(user.email){
		kpl = <>
			{user.email}<br/>
			<LogoutLink>Logout </LogoutLink>
		</>
	}else{
		kpl= <>
			<Link to='/login'>Login</Link>
		</>
	}


	return (<div style={{position:"absolute", bottom:"1em",}}>
		{kpl}
	</div>);
}

export default Sidebar;