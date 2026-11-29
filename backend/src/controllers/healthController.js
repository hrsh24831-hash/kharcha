const healthController = {

  check: function (req, res) {
    res.json({
      status: 'ok',
      message: 'Kharcha backend is running!',
      timestamp: new Date().toISOString()
    });
  }

};

export default healthController;
