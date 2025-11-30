import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Link } from "react-router-dom";
import { AuthContext } from "../../AuthContext";
import styles from "./ArticlesIndividual.module.css"
import { FaUserCircle, FaCalendar } from "react-icons/fa";
import { format } from "date-fns";

export default function ArticlesIndividual() {
    const navigate = useNavigate();
    const { loading: authLoading, loggedIn, userDetails } = useContext(AuthContext);

    const { articleId } = useParams();
    const [article, setArticle] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formState, setFormState] = useState({ content: "" });

    const onChange = (event) => {
        const { name, value } = event.target;
        setFormState({...formState, [name]: value})
    }

    const articleUrl = `https://blog-api-laph.onrender.com/articles/${articleId}`
    const commentsUrl = `https://blog-api-laph.onrender.com/articles/${articleId}/comments`

    useEffect(() => {
        if (authLoading) return;

        const fetchArticle = async () => {
            setLoading(true);

            const response = await fetch(articleUrl, {
                method: "get",
                headers: {
                    'Content-Type': 'application/json',
                }
            })

            if (response.status !== 200) {
                setLoading(false);
                return alert("Could not find article");
            }

            setLoading(false);
            const data = await response.json();

            setArticle(data);
            
        };

        const fetchComments = async () => {
            setLoading(true);

            const response = await fetch(commentsUrl, {
                method: "get",
                headers: {
                    'Content-Type': 'application/json',
                }
            })

            if (response.status !== 200) {
                setLoading(false);
                return alert("Could not find article");
            }

            setLoading(false);
            const data = await response.json();

            setComments(data);
            
        };

        fetchArticle();
        fetchComments();
        
    }, [authLoading, navigate]);

    const onSubmit = async (event) => {
        event.preventDefault();

        if (!loggedIn) {
            alert("You must log in to comment")
            return;
        }

        setLoading(true);
        const storedToken = localStorage.getItem("token");

        const response = await fetch(commentsUrl, {
            method: "post",
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${storedToken}`
            },
            body: JSON.stringify({
                content: formState.content
            })
        })

        const data = await response.json();

        if (response.status !== 201) {
            setLoading(false);
            if (data.error) {
                alert(data.error);
            } else {
                alert("Error: " + (data.error || "Unknown error"));
            }
            return;
        }
        
        const refetchComments = await fetch(commentsUrl, {
            method: "get",
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const updatedComments = await refetchComments.json();
        setComments(updatedComments);
        
        setLoading(false);
        setFormState({ content: "" });

        navigate(`/articles/${articleId}`);
    }

    return (
        <div className="content">
            {loading ? (
                <p>Loading</p>
            ) : (
                <div>
                    {article ? (
                        <div className={styles.articleContainer} key={article.id}>
                            <div className={styles.heading}>
                                <h1>{article.title}</h1>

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
                            <div className={styles.authorDate}>
                                <div>
                                    <FaUserCircle /> {article.User.username}
                                </div> 
                                <div>
                                    <FaCalendar /> {format(new Date(article.publishedat), "MMMM dd, yyyy")}
                                </div>
                            </div>
                            <div className={styles.contentContainer} dangerouslySetInnerHTML={{ __html: article.content }} />

                            <div>

                                <h2>Comments</h2>

                                <form onSubmit={onSubmit}>
                                    <div>
                                        <textarea className={styles.commentBox} type="text" name="content" id="content" value={formState.content} onChange={onChange} required/>
                                    </div>

                                    <button type="submit" disabled={loading}>Post Comment</button>
                                </form>
                                
                                <div className={styles.commentsContainer}>
                                    {comments.map((comment) => (
                                        <div className={styles.comment} key={comment.id}>
                                            <div className={styles.commentAuthorDate}>
                                                <div>
                                                    <FaUserCircle /> {comment.User.username}
                                                </div> 
                                                <div>
                                                    <FaCalendar /> {format(new Date(comment.publishedat), "MMMM dd, yyyy")}
                                                </div>
                                            </div>
                                            <div>{comment.content}</div>

                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p>Could not find article</p>
                    )}
                </div>
            )}
        </div>
    )
}