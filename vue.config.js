const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

const pagesObj = {};

const chromeName = ['options', 'sidepanel', 'newtab'];

chromeName.forEach((name) => {
  pagesObj[name] = {
    entry: `src/${name}/index.js`,
    template: `src/${name}/index.html`,
    filename: `${name}.html`
  };
});

module.exports = {
  lintOnSave: false,
  pages: pagesObj,
  productionSourceMap: false,
  publicPath: './',
  configureWebpack: (config) => {
    // 添加 CopyWebpackPlugin（适配 copy-webpack-plugin@4.x 写法）
    config.plugins.push(
      new CopyWebpackPlugin([
        {
          from: path.resolve(__dirname, 'public'),
          to: path.resolve(__dirname, 'dist'),
          ignore: ['.DS_Store']
        }
      ])
    );

    // 添加 service_worker 入口（直接修改 config，不覆盖默认 entry）
    config.entry = config.entry || {};
    config.entry['../service_worker'] = './src/service_worker.js';

    // 统一输出文件名（不带 hash，Chrome 扩展不需要）
    config.output.filename = 'js/[name].js';
    config.output.chunkFilename = 'js/[name].js';

    config.devtool = 'cheap-source-map';

    if (process.env.NODE_ENV === 'production') {
      config.optimization.minimizer[0].options.terserOptions.compress.drop_console = true;
    }
  },
  css: {
    extract: {
      filename: 'css/[name].css'
    }
  }
};