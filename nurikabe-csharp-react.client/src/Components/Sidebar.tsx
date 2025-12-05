// import { link } from "fs";
import { Link } from "react-router-dom";
import SidebarFooter from "./SidebarFooter";

function Sidebar() {

    let menulist = [
        {
            url: "/board",
            icon: "fa-solid fa-house",
            label: "Board",
        },
        {
            url: "/toypage",
            icon: "fa-solid fa-gear",
            label: "Toy Page",
        },
        {
            url: "/",
            icon: "fa-solid fa-user",
            label: "Profile",
        },
    ];

    return (
        <aside className="sidebar d-flex flex-column" id="sidebar" >
            <h2 className="logo">
                <i className="fa-solid fa-layer-group"></i>
                <span className="label">My App</span>
            </h2>
            <ul className="menu flex-1" style={{}}>
                {menulist.map((item, i)=><li key={i}>
                    <Link to={item.url}>
                        <i className={item.icon}></i>
                        <span className="label">{item.label}</span>
                    </Link>
                </li>)}
            </ul>
            <SidebarFooter/>
        </aside>
    );
}

export default Sidebar;