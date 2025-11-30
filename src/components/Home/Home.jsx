import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../../AuthContext";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import styles from "./Home.module.css"
import { FaUserCircle, FaCalendar } from "react-icons/fa";


export default function Home() {
    const navigate = useNavigate();
    const { loading: authLoading, loggedIn, isVerified, userDetails } = useContext(AuthContext);

    const [articlesList, setArticlesList] = useState([]);

    const [loading, setLoading] = useState(false);    

    const articlesUrl = "https://blog-api-laph.onrender.com/articles/"

    useEffect(() => {
        if (authLoading) return;

        const fetchArticles = async () => {
            setLoading(true);

            const response = await fetch(articlesUrl, {
                method: "get",
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (response.status !== 200) {
                setLoading(false);
                return alert("Error");
            }

            setLoading(false);
            const data = await response.json();

            setArticlesList(data);
            
        };

        fetchArticles();
        
    }, [authLoading, isVerified, navigate]);

    return (
        <div className="content">
            <div className={styles.heading}>
                <h1>The Odin Blog</h1>

                <div>
                    {loggedIn ? (
                        <div className={styles.userHeader}>
                            <FaUserCircle /> {userDetails.username}
                        </div>
                    ) : (
                        <div className={styles.loginHeader}>
                            <Link to="/signup">Signup</Link>
                            <div>/</div>
                            <Link to="/login">Login</Link>
                        </div>
                    )}
                </div>
                
            </div>

            {loading ? (
                <p>Loading</p>
            ) : (
                <div>
                    {articlesList.length > 0 ? (
                        <div>
                            {articlesList.map((article) => (
                                <div className={styles.articleItem} key={article.id}>
                                    <h2>{article.title}</h2>
                                    <div className={styles.authorDate}>
                                        <div>
                                            <FaUserCircle /> {article.User.username}
                                        </div> 
                                        <div>
                                            <FaCalendar /> {format(new Date(article.publishedat), "MMMM dd, yyyy")}
                                        </div>
                                    </div>
                                    <p>{article.content.replace(/<[^>]*>/g, '').slice(0, 500)}...</p>
                                    <Link to={`articles/${article.id}`}>Read More</Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p>No articles</p>
                    )}
                </div>
            )}
        </div>
    )
}