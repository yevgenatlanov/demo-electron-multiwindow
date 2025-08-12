const WebSocket = require("ws");
const { faker } = require("@faker-js/faker");

class DashboardServer {
  constructor(port = 18574) {
    this.port = port;
    this.wss = null;
    this.clients = new Set();
    this.metrics = this.generateInitialMetrics();
    this.activities = [];
    this.users = this.generateInitialUsers();
    this.blogPosts = this.generateInitialBlogPosts();
    this.updateInterval = null;
    this.activityInterval = null;
    this.userUpdateInterval = null;
    this.blogInterval = null;
    this.blogPostInterval = null;
  }

  generateInitialMetrics() {
    return {
      activeUsers: faker.number.int({ min: 800, max: 2000 }),
      revenue: faker.number.int({ min: 30000, max: 80000 }),
      orders: faker.number.int({ min: 150, max: 400 }),
      conversionRate: parseFloat(
        faker.number.float({ min: 2.0, max: 5.0 }).toFixed(1)
      ),
    };
  }

  generateInitialUsers() {
    const roles = ["Admin", "User", "Manager", "Developer", "Designer"];
    return Array.from({ length: 50 }, (_, i) => ({
      id: `user-${(i + 1).toString().padStart(3, "0")}`,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      created_at: faker.date.past({ years: 2 }).toISOString(),
      status: faker.helpers.arrayElement(["active", "inactive"]),
      role: faker.helpers.arrayElement(roles),
      avatar: faker.image.avatar(),
      last_login: faker.date.recent({ days: 30 }).toISOString(),
      location: faker.location.city(),
    }));
  }

  generateInitialBlogPosts() {
    return Array.from({ length: 3 }, (_, i) => ({
      id: `blog-${(i + 1).toString().padStart(3, "0")}`,
      title: faker.lorem.sentence({ min: 4, max: 8 }),
      slug: faker.lorem.slug(),
      excerpt: faker.lorem.paragraph({ min: 2, max: 4 }),
      date: faker.date.past({ years: 2 }).toISOString().split("T")[0],
      author: faker.person.fullName(),
      coverImage: faker.image.urlPicsumPhotos({ width: 800, height: 400 }),
      readTime: `${faker.number.int({ min: 2, max: 15 })} min read`,
      content: faker.lorem.paragraphs(5, "\n\n"),
      isPublished: faker.helpers.arrayElement([true, true, true, false]), // 75% published
      views: faker.number.int({ min: 10, max: 5000 }),
      likes: faker.number.int({ min: 0, max: 500 }),
      category: faker.helpers.arrayElement([
        "Tutorial",
        "Opinion",
        "News",
        "Guide",
        "Review",
      ]),
    }));
  }

  generateNewUser() {
    const roles = ["Admin", "User", "Manager", "Developer", "Designer"];
    return {
      id: `user-${(this.users.length + 1).toString().padStart(3, "0")}`,
      name: faker.person.fullName(),
      email: faker.internet.email(),
      created_at: new Date().toISOString(),
      status: "active",
      role: faker.helpers.arrayElement(roles),
      avatar: faker.image.avatar(),
      last_login: new Date().toISOString(),
      location: faker.location.city(),
    };
  }

  generateNewBlogPost() {
    return {
      id: `blog-${(this.blogPosts.length + 1).toString().padStart(3, "0")}`,
      title: faker.lorem.sentence({ min: 4, max: 8 }),
      slug: faker.lorem.slug(),
      excerpt: faker.lorem.paragraph({ min: 2, max: 4 }),
      date: new Date().toISOString().split("T")[0],
      author: faker.person.fullName(),
      coverImage: faker.image.urlPicsumPhotos({ width: 800, height: 400 }),
      readTime: `${faker.number.int({ min: 2, max: 15 })} min read`,
      content: faker.lorem.paragraphs(5, "\n\n"),
      isPublished: true,
      views: faker.number.int({ min: 1, max: 100 }),
      likes: faker.number.int({ min: 0, max: 10 }),
      category: faker.helpers.arrayElement([
        "Tutorial",
        "Opinion",
        "News",
        "Guide",
        "Review",
      ]),
    };
  }

  generateActivity() {
    const types = ["user_signup", "order", "payment", "refund", "login"];
    const type = faker.helpers.arrayElement(types);

    return {
      id: faker.string.uuid(),
      type,
      user: faker.person.fullName(),
      timestamp: new Date().toISOString(),
      amount:
        type === "user_signup" || type === "login"
          ? 0
          : faker.number.int({ min: 10, max: 500 }),
      details: this.getActivityDetails(type),
    };
  }

  getActivityDetails(type) {
    switch (type) {
      case "user_signup":
        return `New user registered from ${faker.location.city()}`;
      case "order":
        return `Order for ${faker.commerce.productName()}`;
      case "payment":
        return `Payment processed via ${faker.helpers.arrayElement([
          "Credit Card",
          "PayPal",
          "Bank Transfer",
        ])}`;
      case "refund":
        return `Refund issued for order ${faker.string
          .alphanumeric(8)
          .toUpperCase()}`;
      case "login":
        return `User logged in from ${faker.internet.ip()}`;
      default:
        return "Activity occurred";
    }
  }

  updateMetrics() {
    // simulating realistic metric changes
    const changes = {
      activeUsers: faker.number.int({ min: -20, max: 50 }),
      revenue: faker.number.int({ min: -500, max: 2000 }),
      orders: faker.number.int({ min: -5, max: 15 }),
      conversionRate: parseFloat(
        faker.number.float({ min: -0.3, max: 0.3 }).toFixed(1)
      ),
    };

    // applying changes while keeping values in reasonable ranges
    this.metrics.activeUsers = Math.max(
      500,
      this.metrics.activeUsers + changes.activeUsers
    );
    this.metrics.revenue = Math.max(
      10000,
      this.metrics.revenue + changes.revenue
    );
    this.metrics.orders = Math.max(50, this.metrics.orders + changes.orders);
    this.metrics.conversionRate = Math.max(
      1.0,
      Math.min(6.0, this.metrics.conversionRate + changes.conversionRate)
    );

    // push updated metrics
    this.broadcast({
      type: "metrics_update",
      data: this.metrics,
    });

    // console.log("metrics updated:", this.metrics);
  }

  addActivity() {
    const newActivity = this.generateActivity();
    this.activities.unshift(newActivity);

    // keep only last 20 activities
    if (this.activities.length > 20) {
      this.activities = this.activities.slice(0, 20);
    }

    // pushing new activity
    this.broadcast({
      type: "new_activity",
      data: newActivity,
    });

    // console.log("New activity:", newActivity);
  }

  addNewUser() {
    const newUser = this.generateNewUser();
    this.users.unshift(newUser);

    if (this.users.length > 100) {
      this.users = this.users.slice(0, 100);
    }

    // pushing new user
    this.broadcast({
      type: "users_update",
      data: this.users,
    });
  }

  addNewBlogPost() {
    const newPost = this.generateNewBlogPost();
    this.blogPosts.unshift(newPost);

    if (this.blogPosts.length > 20) {
      this.blogPosts = this.blogPosts.slice(0, 20);
    }

    // console.log(
    //   `📝 New blog post added: "${newPost.title}" (Total posts: ${this.blogPosts.length})`
    // );

    // pushing new blog post
    this.broadcast({
      type: "blog_posts_update",
      data: this.blogPosts,
    });

    this.broadcast({
      type: "new_blog_post",
      data: newPost,
    });
  }

  updateBlogPostStats() {
    const postsToUpdate = faker.helpers.arrayElements(this.blogPosts, {
      min: 1,
      max: 5,
    });

    postsToUpdate.forEach((post) => {
      post.views += faker.number.int({ min: 1, max: 20 });
      if (faker.datatype.boolean({ probability: 0.3 })) {
        post.likes += faker.number.int({ min: 1, max: 5 });
      }
    });

    this.broadcast({
      type: "blog_posts_update",
      data: this.blogPosts,
    });
  }

  updateUserStatus() {
    if (this.users.length === 0) return;

    const randomUser =
      this.users[Math.floor(Math.random() * this.users.length)];
    const updateType = faker.helpers.arrayElement(["status", "login"]);

    if (updateType === "status") {
      randomUser.status =
        randomUser.status === "active" ? "inactive" : "active";
    } else {
      randomUser.last_login = new Date().toISOString();
    }

    // Broadcast user update
    this.broadcast({
      type: "user_updated",
      data: randomUser,
    });

    // console.log("user updated:", randomUser);
  }

  broadcast(message) {
    const data = JSON.stringify(message);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  handleConnection(ws) {
    console.log("New WebSocket connection established");
    this.clients.add(ws);

    // Send initial data
    ws.send(
      JSON.stringify({
        type: "initial_data",
        data: {
          metrics: this.metrics,
          activities: this.activities.slice(0, 15),
          users: this.users,
          blogPosts: this.blogPosts,
        },
      })
    );

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message);
        this.handleMessage(ws, data);
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    });

    ws.on("close", () => {
      console.log("WebSocket connection closed");
      this.clients.delete(ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      this.clients.delete(ws);
    });
  }

  handleMessage(ws, data) {
    console.log("Received message:", data);

    switch (data.type) {
      case "ping":
        ws.send(
          JSON.stringify({ type: "pong", timestamp: new Date().toISOString() })
        );
        break;

      case "request_data":
        ws.send(
          JSON.stringify({
            type: "data_response",
            data: {
              metrics: this.metrics,
              activities: this.activities.slice(0, 15),
              users: this.users,
              blogPosts: this.blogPosts,
            },
          })
        );
        break;

      case "request_users":
        ws.send(
          JSON.stringify({
            type: "users_response",
            data: this.users,
          })
        );
        break;

      case "request_blog_posts":
        ws.send(
          JSON.stringify({
            type: "blog_posts_response",
            data: this.blogPosts,
          })
        );
        break;

      case "simulate_activity":
        // Manually trigger a new activity
        this.addActivity();
        break;

      case "add_user":
        this.addNewUser();
        break;

      case "add_blog_post":
        this.addNewBlogPost();
        break;

      default:
        console.log("Unknown message type:", data.type);
    }
  }

  start() {
    this.wss = new WebSocket.Server({
      port: this.port,
      host: "0.0.0.0", // Bind to all interfaces for better accessibility
    });

    this.wss.on("connection", (ws) => {
      this.handleConnection(ws);
    });

    this.wss.on("error", (error) => {
      console.error("WebSocket Server error:", error);
    });

    this.wss.on("listening", () => {
      console.log(`Dashboard WebSocket server started on port ${this.port}`);
    });

    // AUTO UPDATES SECTION
    this.updateInterval = setInterval(() => {
      this.updateMetrics();
    }, 10000);

    this.activityInterval = setInterval(() => {
      this.addActivity();
    }, 10000);

    this.usersInterval = setInterval(() => {
      this.updateUserStatus();
    }, 15000);

    this.blogInterval = setInterval(() => {
      this.updateBlogPostStats();
    }, 150000);

    this.blogPostInterval = setInterval(() => {
      this.addNewBlogPost();
    }, 30000);

    console.log(`Blog posts created: ${this.blogPosts.length}`);

    // adding some basic activities
    for (let i = 0; i < 5; i++) {
      this.activities.push(this.generateActivity());
    }
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
    if (this.activityInterval) {
      clearInterval(this.activityInterval);
    }
    if (this.usersInterval) {
      clearInterval(this.usersInterval);
    }
    if (this.blogInterval) {
      clearInterval(this.blogInterval);
    }
    if (this.blogPostInterval) {
      clearInterval(this.blogPostInterval);
    }
    if (this.wss) {
      this.wss.close();
    }
    console.log("Dashboard WebSocket server stopped");
  }
}

module.exports = DashboardServer;
