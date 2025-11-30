import App from "./App";
import Home from "./components/Home/Home";
import Login from "./components/Login/Login";
import Signup from "./components/Signup/Signup";
import ArticlesIndividual from "./components/ArticlesIndividual/ArticlesIndividual";

const routes = [
  {
    path: "/",
    element: <App />,
    children: [
        {
            index: true,
            element: <Home />,
        },
        {
            path: "login",
            element: <Login />,
        },
        {
            path: "signup",
            element: <Signup />,
        },
        {
            path: "articles/:articleId",
            element: <ArticlesIndividual />,
        }
    ],
  },
];

export default routes;